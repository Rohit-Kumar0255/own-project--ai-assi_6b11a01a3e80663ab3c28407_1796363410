const { ExpertReview, DiseaseDiagnosis, User, Notification } = require('../models');

/**
 * Get pending and assigned review cases for expert
 * GET /api/experts/cases?status=pending
 */
const getCases = async (req, res, next) => {
  try {
    const status = req.query.status || 'pending';
    const query = {};

    if (status !== 'all') {
      query.status = status;
    }

    // Expert can view cases assigned to them or unassigned pending cases
    if (req.user.role === 'expert') {
      if (status === 'all') {
        query.$or = [
          { assignedExpertId: req.user.id },
          { assignedExpertId: null, status: 'pending' }
        ];
      }
    }

    const cases = await ExpertReview.find(query)
      .populate({
        path: 'diagnosisId',
        select: 'diseaseName confidenceScore confidenceTier diagnosticStatus severityAssessment imagePath createdAt farmerNotes'
      })
      .populate('farmerId', 'name phone district state email')
      .populate('assignedExpertId', 'name email specialization')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: cases.length,
      cases
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get detailed case for review
 * GET /api/experts/cases/:id
 */
const getCaseById = async (req, res, next) => {
  try {
    const reviewCase = await ExpertReview.findById(req.params.id)
      .populate({
        path: 'diagnosisId',
        populate: { path: 'cropRecordId' }
      })
      .populate('farmerId', 'name phone email district state')
      .populate('assignedExpertId', 'name specialization');

    if (!reviewCase) {
      return res.status(404).json({
        success: false,
        error: 'Expert review case not found.'
      });
    }

    return res.status(200).json({
      success: true,
      case: reviewCase
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Expert claims / assigns a case
 * PUT /api/experts/cases/:id/assign
 */
const assignCase = async (req, res, next) => {
  try {
    const reviewCase = await ExpertReview.findById(req.params.id);
    if (!reviewCase) {
      return res.status(404).json({
        success: false,
        error: 'Review case not found.'
      });
    }

    reviewCase.assignedExpertId = req.user.id;
    if (reviewCase.status === 'pending') {
      reviewCase.status = 'assigned';
    }
    await reviewCase.save();

    // Create notification for the farmer
    await Notification.create({
      userId: reviewCase.farmerId,
      title: 'Agronomist Assigned / विशेषज्ञ नियुक्त',
      titleHi: 'कृषि विशेषज्ञ नियुक्त किया गया',
      message: `Agronomist ${req.user.name} has been assigned to your crop case.`,
      messageHi: `कृषि विशेषज्ञ ${req.user.name} आपके फसल रोग मामले की समीक्षा कर रहे हैं।`,
      type: 'expert_assignment',
      referenceId: reviewCase._id,
      referenceType: 'ExpertReview'
    });

    return res.status(200).json({
      success: true,
      message: `Case assigned to ${req.user.name}`,
      case: reviewCase
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Expert requests more information or additional photographs from farmer
 * PUT /api/experts/cases/:id/request-info
 */
const requestMoreInfo = async (req, res, next) => {
  try {
    const { notes } = req.body;
    if (!notes || !notes.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Please provide clinical instructions detailing what additional information is needed.'
      });
    }

    const reviewCase = await ExpertReview.findById(req.params.id);
    if (!reviewCase) {
      return res.status(404).json({
        success: false,
        error: 'Review case not found.'
      });
    }

    reviewCase.assignedExpertId = req.user.id;
    reviewCase.status = 'info_requested';
    reviewCase.infoRequestedNotes = notes.trim();
    reviewCase.infoRequestedAt = new Date();
    await reviewCase.save();

    // Create notification for farmer
    await Notification.create({
      userId: reviewCase.farmerId,
      title: 'Action Required: More Photos/Details Needed / अतिरिक्त जानकारी चाहिए',
      titleHi: 'कृपया अतिरिक्त फोटो या जानकारी प्रदान करें',
      message: `Agronomist ${req.user.name} requested more information: "${notes.trim()}"`,
      messageHi: `कृषि विशेषज्ञ ${req.user.name} ने अतिरिक्त जानकारी मांगी है: "${notes.trim()}"`,
      type: 'info_requested',
      referenceId: reviewCase._id,
      referenceType: 'ExpertReview'
    });

    return res.status(200).json({
      success: true,
      message: 'Information request delivered to farmer',
      case: reviewCase
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Submit expert review feedback, diagnosis, and verified treatment recommendations
 * PUT /api/experts/cases/:id/review
 */
const submitReview = async (req, res, next) => {
  try {
    const {
      expertDiagnosis,
      expertConfidence,
      severityCategory,
      expertNotes,
      recommendedTreatment
    } = req.body;

    if (!expertDiagnosis || !expertNotes) {
      return res.status(400).json({
        success: false,
        error: 'Please provide both expertDiagnosis and expertNotes.'
      });
    }

    const reviewCase = await ExpertReview.findById(req.params.id);
    if (!reviewCase) {
      return res.status(404).json({
        success: false,
        error: 'Review case not found.'
      });
    }

    reviewCase.assignedExpertId = req.user.id;
    reviewCase.expertDiagnosis = expertDiagnosis;
    reviewCase.expertConfidence = expertConfidence || 'high';
    reviewCase.severityCategory = severityCategory || 'Moderate';
    reviewCase.expertNotes = expertNotes;
    reviewCase.recommendedTreatment = recommendedTreatment || '';
    reviewCase.status = 'completed';
    reviewCase.reviewedAt = new Date();

    await reviewCase.save();

    // Dispatch completion notification to farmer
    const diagClean = expertDiagnosis.replace('Tomato___', '').replace(/_/g, ' ');
    await Notification.create({
      userId: reviewCase.farmerId,
      title: 'Agronomic Review Completed / विशेषज्ञ समीक्षा पूर्ण',
      titleHi: 'विशेषज्ञ समीक्षा पूरी हुई',
      message: `Agronomist ${req.user.name} confirmed: ${diagClean}. Click to view clinical prescription.`,
      messageHi: `विशेषज्ञ ${req.user.name} द्वारा निदान: ${diagClean}. विस्तृत उपचार देखें।`,
      type: 'review_completed',
      referenceId: reviewCase._id,
      referenceType: 'ExpertReview'
    });

    return res.status(200).json({
      success: true,
      message: 'Expert agronomic review submitted successfully',
      case: reviewCase
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getCases,
  getCaseById,
  assignCase,
  requestMoreInfo,
  submitReview
};
