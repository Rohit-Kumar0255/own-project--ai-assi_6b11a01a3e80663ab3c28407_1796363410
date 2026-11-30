const express = require('express');
const router = express.Router();
const {
  diagnoseLeaf,
  getHistory,
  getDiagnosisById,
  requestExpertReview,
  respondToExpertRequest
} = require('../controllers/diagnosisController');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(authenticate);

// Leaf upload and AI diagnosis
router.post('/diagnose', upload.single('image'), diagnoseLeaf);

// History and details
router.get('/history', getHistory);
router.get('/:id', getDiagnosisById);

// Request expert review
router.post('/:id/request-expert-review', requestExpertReview);

// Farmer responds to information request
router.put('/cases/:id/respond', upload.single('image'), respondToExpertRequest);

module.exports = router;
