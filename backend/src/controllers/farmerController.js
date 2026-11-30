const { User, CropRecord, DiseaseDiagnosis } = require('../models');

/**
 * Get farmer profile and dashboard overview
 * GET /api/farmers/profile
 */
const getProfile = async (req, res, next) => {
  try {
    const farmer = await User.findById(req.user.id);
    const totalCrops = await CropRecord.countDocuments({ farmerId: req.user.id, status: 'active' });
    const totalDiagnoses = await DiseaseDiagnosis.countDocuments({ farmerId: req.user.id });

    return res.status(200).json({
      success: true,
      profile: {
        id: farmer._id,
        name: farmer.name,
        email: farmer.email,
        phone: farmer.phone,
        district: farmer.district,
        state: farmer.state,
        preferredLanguage: farmer.preferredLanguage,
        activePlotsCount: totalCrops,
        totalDiagnosesCount: totalDiagnoses,
        memberSince: farmer.createdAt
      }
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Update farmer profile
 * PUT /api/farmers/profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, district, state, preferredLanguage } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      {
        ...(name && { name }),
        ...(phone !== undefined && { phone }),
        ...(district && { district }),
        ...(state && { state }),
        ...(preferredLanguage && { preferredLanguage })
      },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      profile: updatedUser
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getProfile,
  updateProfile
};
