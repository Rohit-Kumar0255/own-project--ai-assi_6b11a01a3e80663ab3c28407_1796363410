const express = require('express');
const router = express.Router();
const {
  getCases,
  getCaseById,
  assignCase,
  requestMoreInfo,
  submitReview
} = require('../controllers/expertController');
const { authenticate } = require('../middleware/auth');
const { authorizeRoles } = require('../middleware/rbac');

router.use(authenticate);
router.use(authorizeRoles('expert', 'admin'));

router.get('/cases', getCases);
router.get('/cases/:id', getCaseById);
router.put('/cases/:id/assign', assignCase);
router.put('/cases/:id/request-info', requestMoreInfo);
router.put('/cases/:id/review', submitReview);

module.exports = router;
