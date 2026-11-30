const express = require('express');
const router = express.Router();
const { addCheckpoint, getCheckpoints } = require('../controllers/recoveryController');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(authenticate);

// Add recovery checkpoint with follow-up photograph
router.post('/:diagnosisId/checkpoint', upload.single('image'), addCheckpoint);

// Get progression history
router.get('/:diagnosisId', getCheckpoints);

module.exports = router;
