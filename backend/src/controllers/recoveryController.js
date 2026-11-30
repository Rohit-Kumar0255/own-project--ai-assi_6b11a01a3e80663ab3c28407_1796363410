const { RecoveryMonitoring, DiseaseDiagnosis, CropRecord } = require('../models');
const aiService = require('../services/aiService');

/**
 * Upload follow-up leaf image and log recovery checkpoint
 * POST /api/recovery/:diagnosisId/checkpoint
 */
const addCheckpoint = async (req, res, next) => {
  try {
    const { diagnosisId } = req.params;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Please upload a follow-up leaf photograph.'
      });
    }

    const diagnosis = await DiseaseDiagnosis.findById(diagnosisId);
    if (!diagnosis) {
      return res.status(404).json({
        success: false,
        error: 'Initial diagnosis record not found.'
      });
    }

    // Authorization check
    if (diagnosis.farmerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Unauthorized. You do not own this diagnosis record.'
      });
    }

    // Run AI severity analysis on follow-up photo
    const followUpImagePath = req.file.path;
    const aiResult = await aiService.predictImage(followUpImagePath);
    const newSeverity = aiResult.severity_assessment.severity_percentage;
    const newCategory = aiResult.severity_assessment.severity_category;

    // Determine checkpoint number & previous severity
    const existingCheckpoints = await RecoveryMonitoring.find({ diagnosisId }).sort({ checkpointNumber: 1 });
    const checkpointNumber = existingCheckpoints.length + 1;

    let baselineSeverity = diagnosis.severityAssessment.severityPercentage;
    let previousSeverity = baselineSeverity;

    if (existingCheckpoints.length > 0) {
      previousSeverity = existingCheckpoints[existingCheckpoints.length - 1].severityPercentage;
    }

    const severityDelta = parseFloat((newSeverity - previousSeverity).toFixed(2));

    // Determine observation status
    let observationStatus = 'stagnant';
    if (severityDelta <= -1.0) {
      observationStatus = 'improving';
    } else if (severityDelta >= 1.5) {
      observationStatus = 'deteriorating';
    }

    // Days since diagnosis
    const diagnosisDate = new Date(diagnosis.createdAt);
    const today = new Date();
    const daysSinceDiagnosis = Math.max(1, Math.round((today - diagnosisDate) / (1000 * 60 * 60 * 24)));

    const checkpoint = await RecoveryMonitoring.create({
      diagnosisId: diagnosis._id,
      farmerId: req.user.id,
      cropRecordId: diagnosis.cropRecordId,
      checkpointNumber,
      daysSinceDiagnosis,
      followUpImagePath,
      severityPercentage: newSeverity,
      severityCategory: newCategory,
      severityDelta,
      observationStatus,
      overlayVisualizationPath: aiResult.severity_assessment.overlay_visualization_path || '',
      farmerNotes: req.body.farmerNotes || '',
      appliedTreatmentNotes: req.body.appliedTreatmentNotes || ''
    });

    return res.status(201).json({
      success: true,
      message: `Recovery checkpoint #${checkpointNumber} recorded successfully`,
      checkpoint: {
        id: checkpoint._id,
        checkpointNumber,
        daysSinceDiagnosis,
        baselineSeverity,
        previousSeverity,
        currentSeverity: newSeverity,
        severityCategory: newCategory,
        severityDelta,
        observationStatus,
        farmerNotes: checkpoint.farmerNotes,
        appliedTreatmentNotes: checkpoint.appliedTreatmentNotes,
        createdAt: checkpoint.createdAt
      }
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get recovery progression history for a diagnosis
 * GET /api/recovery/:diagnosisId
 */
const getCheckpoints = async (req, res, next) => {
  try {
    const { diagnosisId } = req.params;

    const diagnosis = await DiseaseDiagnosis.findById(diagnosisId);
    if (!diagnosis) {
      return res.status(404).json({
        success: false,
        error: 'Diagnosis record not found.'
      });
    }

    // Farmer check
    if (diagnosis.farmerId.toString() !== req.user.id && req.user.role === 'farmer') {
      return res.status(403).json({
        success: false,
        error: 'Unauthorized access to this recovery history.'
      });
    }

    const checkpoints = await RecoveryMonitoring.find({ diagnosisId }).sort({ checkpointNumber: 1 });

    const baseline = {
      checkpoint: 0,
      daysSinceDiagnosis: 0,
      severityPercentage: diagnosis.severityAssessment.severityPercentage,
      severityCategory: diagnosis.severityAssessment.severityCategory,
      date: diagnosis.createdAt
    };

    return res.status(200).json({
      success: true,
      diagnosisId: diagnosis._id,
      diseaseName: diagnosis.diseaseName,
      cropName: diagnosis.cropName,
      baseline,
      totalCheckpoints: checkpoints.length,
      checkpoints
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  addCheckpoint,
  getCheckpoints
};
