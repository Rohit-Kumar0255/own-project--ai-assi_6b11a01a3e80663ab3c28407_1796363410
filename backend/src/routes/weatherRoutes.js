const express = require('express');
const router = express.Router();
const {
  getWeatherIntelligence,
  getAlerts,
  assessRisk
} = require('../controllers/weatherController');

router.get('/intelligence', getWeatherIntelligence);
router.get('/alerts', getAlerts);
router.post('/risk-assessment', assessRisk);

module.exports = router;
