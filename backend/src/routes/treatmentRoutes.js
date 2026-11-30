const express = require('express');
const router = express.Router();
const { getTreatment, getAllTreatments } = require('../controllers/treatmentController');
const { authenticate } = require('../middleware/auth');

// Allow authenticated users to view treatments
router.use(authenticate);

router.get('/', getAllTreatments);
router.get('/:diseaseName', getTreatment);

module.exports = router;
