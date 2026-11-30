const { CropRecord } = require('../models');

/**
 * Register a new crop plot
 * POST /api/crops
 */
const createCrop = async (req, res, next) => {
  try {
    const { cropType, variety, plotName, areaAcres, sowingDate, soilType, irrigationType, notes } = req.body;

    const crop = await CropRecord.create({
      farmerId: req.user.id,
      cropType: cropType || 'Tomato',
      variety: variety || 'Hybrid Tomato',
      plotName,
      areaAcres,
      sowingDate: sowingDate || Date.now(),
      soilType: soilType || 'Loamy',
      irrigationType: irrigationType || 'Drip',
      notes: notes || ''
    });

    return res.status(201).json({
      success: true,
      message: 'Crop plot successfully registered',
      crop
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get all crop plots for the logged in farmer
 * GET /api/crops
 */
const getMyCrops = async (req, res, next) => {
  try {
    const crops = await CropRecord.find({ farmerId: req.user.id }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: crops.length,
      crops
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get single crop plot by ID
 * GET /api/crops/:id
 */
const getCropById = async (req, res, next) => {
  try {
    const crop = await CropRecord.findById(req.params.id);

    if (!crop) {
      return res.status(404).json({
        success: false,
        error: 'Crop record not found'
      });
    }

    // Ensure farmer owns this crop unless admin
    if (crop.farmerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Unauthorized access to this crop record'
      });
    }

    return res.status(200).json({
      success: true,
      crop
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Update crop plot details
 * PUT /api/crops/:id
 */
const updateCrop = async (req, res, next) => {
  try {
    let crop = await CropRecord.findById(req.params.id);

    if (!crop) {
      return res.status(404).json({
        success: false,
        error: 'Crop record not found'
      });
    }

    if (crop.farmerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Unauthorized to modify this crop record'
      });
    }

    crop = await CropRecord.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    return res.status(200).json({
      success: true,
      message: 'Crop record updated successfully',
      crop
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Delete / Archive crop plot
 * DELETE /api/crops/:id
 */
const deleteCrop = async (req, res, next) => {
  try {
    const crop = await CropRecord.findById(req.params.id);

    if (!crop) {
      return res.status(404).json({
        success: false,
        error: 'Crop record not found'
      });
    }

    if (crop.farmerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Unauthorized to delete this crop record'
      });
    }

    await crop.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Crop record removed successfully'
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createCrop,
  getMyCrops,
  getCropById,
  updateCrop,
  deleteCrop
};
