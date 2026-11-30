const treatmentService = require('../services/treatmentService');

/**
 * Get treatment by disease label
 * GET /api/treatments/:diseaseName
 */
const getTreatment = async (req, res, next) => {
  try {
    const { diseaseName } = req.params;
    const treatment = await treatmentService.getTreatmentByDisease(diseaseName);

    if (!treatment) {
      return res.status(404).json({
        success: false,
        error: `No treatment record found for disease '${diseaseName}'`
      });
    }

    return res.status(200).json({
      success: true,
      treatment
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get all treatments in knowledge base
 * GET /api/treatments
 */
const getAllTreatments = async (req, res, next) => {
  try {
    const treatments = await treatmentService.getAllTreatments();
    return res.status(200).json({
      success: true,
      count: treatments.length,
      treatments
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getTreatment,
  getAllTreatments
};
