const { User, CropRecord, DiseaseDiagnosis, ExpertReview, TreatmentRecord, WeatherAlert } = require('../models');

/**
 * System analytics overview
 * GET /api/admin/stats
 */
const getSystemStats = async (req, res, next) => {
  try {
    const totalFarmers = await User.countDocuments({ role: 'farmer' });
    const totalExperts = await User.countDocuments({ role: 'expert' });
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    const totalCrops = await CropRecord.countDocuments();
    const totalDiagnoses = await DiseaseDiagnosis.countDocuments();
    const pendingReviews = await ExpertReview.countDocuments({ status: 'pending' });
    const completedReviews = await ExpertReview.countDocuments({ status: 'completed' });
    const totalTreatments = await TreatmentRecord.countDocuments();

    return res.status(200).json({
      success: true,
      stats: {
        users: {
          farmers: totalFarmers,
          experts: totalExperts,
          admins: totalAdmins,
          total: totalFarmers + totalExperts + totalAdmins
        },
        crops: {
          totalRegistered: totalCrops
        },
        diagnostics: {
          totalAiDiagnoses: totalDiagnoses,
          pendingExpertReviews: pendingReviews,
          completedExpertReviews: completedReviews
        },
        knowledgeBase: {
          verifiedTreatmentsCount: totalTreatments
        }
      }
    });
  } catch (err) {
    next(err);
  }
};

/**
 * List all users with pagination & role filtering
 * GET /api/admin/users
 */
const listUsers = async (req, res, next) => {
  try {
    const role = req.query.role;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const query = {};
    if (role && ['farmer', 'expert', 'admin'].includes(role)) {
      query.role = role;
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit);

    return res.status(200).json({
      success: true,
      count: users.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      users
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Update user role or account status
 * PUT /api/admin/users/:id/role
 */
const updateUserRole = async (req, res, next) => {
  try {
    const { role, isActive } = req.body;

    const updateData = {};
    if (role && ['farmer', 'expert', 'admin'].includes(role)) {
      updateData.role = role;
    }
    if (isActive !== undefined) {
      updateData.isActive = Boolean(isActive);
    }

    const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true }).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'User updated successfully',
      user
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Delete a user
 * DELETE /api/admin/users/:id
 */
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    if (user.role === 'admin' && user._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        error: 'Administrators cannot delete their own active account.'
      });
    }

    await user.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'User removed successfully'
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Assign expert to a review case
 * POST /api/admin/experts/assign
 */
const assignExpert = async (req, res, next) => {
  try {
    const { reviewCaseId, expertId } = req.body;

    const reviewCase = await ExpertReview.findById(reviewCaseId);
    if (!reviewCase) {
      return res.status(404).json({ success: false, error: 'Review case not found' });
    }

    const expert = await User.findOne({ _id: expertId, role: 'expert' });
    if (!expert) {
      return res.status(404).json({ success: false, error: 'Expert user not found or user is not an expert' });
    }

    reviewCase.assignedExpertId = expert._id;
    reviewCase.status = 'in_review';
    await reviewCase.save();

    return res.status(200).json({
      success: true,
      message: `Case successfully assigned to expert ${expert.name}`,
      reviewCase
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Create new knowledge base treatment record
 * POST /api/admin/treatments
 */
const createTreatment = async (req, res, next) => {
  try {
    const treatment = await TreatmentRecord.create(req.body);
    return res.status(201).json({
      success: true,
      message: 'Treatment record created successfully in knowledge base',
      treatment
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Create a new weather alert
 * POST /api/admin/weather-alerts
 */
const createWeatherAlert = async (req, res, next) => {
  try {
    const alert = await WeatherAlert.create(req.body);
    return res.status(201).json({
      success: true,
      message: 'Weather alert published successfully',
      alert
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getSystemStats,
  listUsers,
  updateUserRole,
  deleteUser,
  assignExpert,
  createTreatment,
  createWeatherAlert
};
