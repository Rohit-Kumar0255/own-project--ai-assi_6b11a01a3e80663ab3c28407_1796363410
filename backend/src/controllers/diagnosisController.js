const path = require('path');
const { DiseaseDiagnosis, CropRecord, ExpertReview, User, Notification } = require('../models');
const aiService = require('../services/aiService');
const treatmentService = require('../services/treatmentService');
const weatherService = require('../services/weatherService');

/**
 * Upload leaf photograph and execute AI diagnosis + severity + ICAR treatments
 * POST /api/diagnosis/diagnose
 */
const diagnoseLeaf = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Please upload a leaf photograph (JPEG, PNG, or WebP up to 5MB).'
      });
    }

    const { cropRecordId, farmerNotes, requestExpertReview } = req.body;

    if (!cropRecordId) {
      return res.status(400).json({
        success: false,
        error: 'Crop plot ID (cropRecordId) is required to associate diagnosis with a field.'
      });
    }

    // Verify crop record belongs to farmer
    const crop = await CropRecord.findById(cropRecordId);
    if (!crop) {
      return res.status(404).json({
        success: false,
        error: 'Referenced crop plot was not found.'
      });
    }

    if (crop.farmerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Unauthorized. You do not own this crop record.'
      });
    }

    // 1. Invoke Python AI microservice (Classification + Color-Space Severity)
    const localImagePath = req.file.path;
    const aiResult = await aiService.predictImage(localImagePath);

    // 2. Obtain regional weather context & disease risk
    const farmer = await User.findById(req.user.id);
    const districtAlerts = await weatherService.getAlertsForDistrict(farmer ? farmer.district : 'Nashik');
    const primaryAlert = districtAlerts[0] || {};

    const weatherContext = {
      temperature: primaryAlert.temperature || 26.0,
      humidity: primaryAlert.humidity || 75.0,
      rainRisk: primaryAlert.rainRisk || false,
      fungalRiskLevel: primaryAlert.fungalRiskLevel || 'Moderate'
    };

    // 3. Persist Diagnosis Record
    const diagnosis = new DiseaseDiagnosis({
      farmerId: req.user.id,
      cropRecordId: crop._id,
      imagePath: localImagePath,
      originalFilename: req.file.originalname,
      cropName: aiResult.crop_name || 'Tomato',
      diseaseName: aiResult.disease_prediction,
      diseaseClassId: aiResult.disease_class_id,
      confidenceScore: aiResult.confidence_score,
      confidenceTier: aiResult.confidence_tier,
      diagnosticStatus: aiResult.diagnostic_status,
      recommendedAction: aiResult.recommended_action,
      classProbabilities: aiResult.class_probabilities,
      severityAssessment: {
        severityPercentage: aiResult.severity_assessment.severity_percentage,
        severityCategory: aiResult.severity_assessment.severity_category,
        severityTierDescription: aiResult.severity_assessment.severity_tier_description,
        reliabilityScore: aiResult.severity_assessment.reliability_score,
        overlayVisualizationPath: aiResult.severity_assessment.overlay_visualization_path || ''
      },
      weatherContext: weatherContext,
      farmerNotes: farmerNotes || ''
    });

    // 4. Auto-flag for Expert Review if low/medium confidence or requested by farmer
    const tierLower = String(aiResult.confidence_tier || '').toLowerCase();
    const isLowConfidence = tierLower === 'low' || aiResult.confidence_score < 0.60;
    const isMediumConfidence = tierLower === 'medium' || (aiResult.confidence_score >= 0.60 && aiResult.confidence_score < 0.85);
    const shouldCreateExpertReview =
      isLowConfidence ||
      isMediumConfidence ||
      requestExpertReview === 'true' ||
      requestExpertReview === true;

    if (shouldCreateExpertReview) {
      let escalationReason = 'farmer_request';
      if (isLowConfidence) {
        escalationReason = 'low_confidence';
      } else if (isMediumConfidence) {
        escalationReason = 'medium_confidence';
      }

      diagnosis.expertReviewRequested = true;
      const reviewCase = await ExpertReview.create({
        diagnosisId: diagnosis._id,
        farmerId: req.user.id,
        status: 'pending',
        escalationReason,
        farmerQuery: farmerNotes || (isLowConfidence ? 'Automated triage: Low AI confidence (<60%). Agronomist evaluation required.' : (isMediumConfidence ? 'Automated triage: Medium AI confidence (60-84%). Agronomist verification recommended.' : 'Farmer requested expert review.'))
      });
      diagnosis.expertReviewId = reviewCase._id;

      // Create notification for farmer
      await Notification.create({
        userId: req.user.id,
        title: 'Case Queued for Expert Agronomist Review / विशेषज्ञ समीक्षा कतार में',
        titleHi: 'मामला कृषि विशेषज्ञ समीक्षा के लिए दर्ज',
        message: isLowConfidence
          ? 'AI confidence was low. Your scan was automatically escalated to an agronomist for clinical verification.'
          : 'Your crop scan has been forwarded to agricultural experts for second-opinion review.',
        messageHi: 'आपकी फसल फोटो कृषि विशेषज्ञ के पास समीक्षा हेतु भेज दी गई है।',
        type: 'expert_assignment',
        referenceId: reviewCase._id,
        referenceType: 'ExpertReview'
      });
    }

    await diagnosis.save();

    // 5. Retrieve verified ICAR agronomic guidance
    const treatmentGuidance = await treatmentService.getTreatmentByDisease(aiResult.disease_prediction);

    return res.status(201).json({
      success: true,
      message: 'AI Leaf Diagnosis and Severity Assessment completed successfully',
      diagnosis: {
        id: diagnosis._id,
        cropPlot: crop.plotName,
        diseaseName: diagnosis.diseaseName,
        commonName: treatmentGuidance ? treatmentGuidance.commonName : diagnosis.diseaseName,
        confidenceScore: diagnosis.confidenceScore,
        confidenceTier: diagnosis.confidenceTier,
        diagnosticStatus: diagnosis.diagnosticStatus,
        recommendedAction: diagnosis.recommendedAction,
        classProbabilities: diagnosis.classProbabilities,
        severity: diagnosis.severityAssessment,
        weatherContext: diagnosis.weatherContext,
        expertReviewRequested: diagnosis.expertReviewRequested,
        expertReviewId: diagnosis.expertReviewId,
        createdAt: diagnosis.createdAt
      },
      verifiedTreatment: treatmentGuidance || null,
      weatherAlert: primaryAlert
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get diagnosis history for the authenticated farmer
 * GET /api/diagnosis/history
 */
const getHistory = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const query = { farmerId: req.user.id };
    if (req.query.cropRecordId) {
      query.cropRecordId = req.query.cropRecordId;
    }

    const total = await DiseaseDiagnosis.countDocuments(query);
    const diagnoses = await DiseaseDiagnosis.find(query)
      .populate('cropRecordId', 'plotName cropType variety')
      .populate('expertReviewId', 'status expertDiagnosis expertNotes infoRequestedNotes')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      success: true,
      count: diagnoses.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      diagnoses
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get single diagnosis details by ID
 * GET /api/diagnosis/:id
 */
const getDiagnosisById = async (req, res, next) => {
  try {
    const diagnosis = await DiseaseDiagnosis.findById(req.params.id)
      .populate('cropRecordId')
      .populate('farmerId', 'name email phone district state')
      .populate({
        path: 'expertReviewId',
        populate: { path: 'assignedExpertId', select: 'name specialization email' }
      });

    if (!diagnosis) {
      return res.status(404).json({
        success: false,
        error: 'Diagnosis record not found'
      });
    }

    // Role check: farmer can only view own, expert & admin can view all
    if (
      diagnosis.farmerId._id.toString() !== req.user.id &&
      req.user.role === 'farmer'
    ) {
      return res.status(403).json({
        success: false,
        error: 'Unauthorized access to this diagnosis'
      });
    }

    const treatment = await treatmentService.getTreatmentByDisease(diagnosis.diseaseName);

    return res.status(200).json({
      success: true,
      diagnosis,
      treatment
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Request expert review for an existing diagnosis
 * POST /api/diagnosis/:id/request-expert-review
 */
const requestExpertReview = async (req, res, next) => {
  try {
    const diagnosis = await DiseaseDiagnosis.findById(req.params.id);

    if (!diagnosis) {
      return res.status(404).json({
        success: false,
        error: 'Diagnosis record not found'
      });
    }

    if (diagnosis.farmerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Unauthorized. You do not own this diagnosis.'
      });
    }

    if (diagnosis.expertReviewRequested && diagnosis.expertReviewId) {
      return res.status(400).json({
        success: false,
        error: 'Expert review has already been submitted and is currently queued.'
      });
    }

    const { notes } = req.body;

    const review = await ExpertReview.create({
      diagnosisId: diagnosis._id,
      farmerId: req.user.id,
      status: 'pending',
      escalationReason: 'farmer_request',
      farmerQuery: notes || 'Farmer requested manual agronomic review of this diagnosis.'
    });

    diagnosis.expertReviewRequested = true;
    diagnosis.expertReviewId = review._id;
    await diagnosis.save();

    // Create notification for farmer
    await Notification.create({
      userId: req.user.id,
      title: 'Expert Review Requested / विशेषज्ञ समीक्षा का अनुरोध',
      titleHi: 'विशेषज्ञ समीक्षा का अनुरोध दर्ज',
      message: 'Your request for agricultural expert review has been received. An agronomist will review your scan shortly.',
      messageHi: 'विशेषज्ञ समीक्षा का अनुरोध प्राप्त हुआ। जल्द ही कृषि विशेषज्ञ समीक्षा करेंगे।',
      type: 'expert_assignment',
      referenceId: review._id,
      referenceType: 'ExpertReview'
    });

    return res.status(201).json({
      success: true,
      message: 'Expert review request successfully queued for agronomic evaluation',
      review
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Farmer responds to expert request for more information / photos
 * PUT /api/diagnosis/cases/:id/respond
 */
const respondToExpertRequest = async (req, res, next) => {
  try {
    const reviewCase = await ExpertReview.findById(req.params.id);
    if (!reviewCase) {
      return res.status(404).json({
        success: false,
        error: 'Review case not found'
      });
    }

    if (reviewCase.farmerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Unauthorized. You do not own this review case.'
      });
    }

    const { responseNotes } = req.body;
    if (!responseNotes && !req.file) {
      return res.status(400).json({
        success: false,
        error: 'Please provide either response notes or an additional photograph.'
      });
    }

    if (responseNotes) {
      reviewCase.farmerFollowUpResponse = responseNotes.trim();
    }
    if (req.file) {
      reviewCase.farmerFollowUpImage = req.file.path;
    }

    reviewCase.farmerRespondedAt = new Date();
    reviewCase.status = 'in_review';
    await reviewCase.save();

    // Notify assigned expert if exists
    if (reviewCase.assignedExpertId) {
      await Notification.create({
        userId: reviewCase.assignedExpertId,
        title: 'Farmer Responded to Information Request / किसान ने जानकारी दी',
        titleHi: 'किसान द्वारा मांगी गई जानकारी प्रदान की गई',
        message: `Farmer provided additional details for Case #${reviewCase._id.toString().slice(-6)}.`,
        messageHi: `किसान ने केस #${reviewCase._id.toString().slice(-6)} के लिए अतिरिक्त विवरण प्रदान किया है।`,
        type: 'info_requested',
        referenceId: reviewCase._id,
        referenceType: 'ExpertReview'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Response delivered to agronomist for ongoing review',
      case: reviewCase
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  diagnoseLeaf,
  getHistory,
  getDiagnosisById,
  requestExpertReview,
  respondToExpertRequest
};
