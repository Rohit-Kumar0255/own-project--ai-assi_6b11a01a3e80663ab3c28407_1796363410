const express = require('express');
const router = express.Router();
const {
  getSystemStats,
  listUsers,
  updateUserRole,
  deleteUser,
  assignExpert,
  createTreatment,
  createWeatherAlert
} = require('../controllers/adminController');
const { authenticate } = require('../middleware/auth');
const { authorizeRoles } = require('../middleware/rbac');

router.use(authenticate);
router.use(authorizeRoles('admin'));

router.get('/stats', getSystemStats);
router.get('/users', listUsers);
router.put('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);
router.post('/experts/assign', assignExpert);
router.post('/treatments', createTreatment);
router.post('/weather-alerts', createWeatherAlert);

module.exports = router;
