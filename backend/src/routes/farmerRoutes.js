const express = require('express');
const router = express.Router();
const { getProfile, updateProfile } = require('../controllers/farmerController');
const { authenticate } = require('../middleware/auth');
const { authorizeRoles } = require('../middleware/rbac');

// Farmer profile operations
router.use(authenticate);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);

module.exports = router;
