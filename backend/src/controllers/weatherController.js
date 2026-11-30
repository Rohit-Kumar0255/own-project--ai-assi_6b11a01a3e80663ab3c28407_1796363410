const weatherService = require('../services/weatherService');
const { WeatherAlert } = require('../models');

/**
 * Get comprehensive weather intelligence & disease risks
 * GET /api/weather/intelligence?district=Nashik&lat=19.99&lon=73.78
 */
const getWeatherIntelligence = async (req, res, next) => {
  try {
    const district = req.query.district || (req.user ? req.user.district : 'Nashik');
    const { lat, lon } = req.query;

    const intelligence = await weatherService.getWeatherIntelligence(district, lat, lon);

    return res.status(200).json({
      success: true,
      data: intelligence
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get weather alerts for a district
 * GET /api/weather/alerts?district=Nashik
 */
const getAlerts = async (req, res, next) => {
  try {
    const district = req.query.district || (req.user ? req.user.district : 'Nashik');
    const alerts = await weatherService.getAlertsForDistrict(district);

    return res.status(200).json({
      success: true,
      district,
      count: alerts.length,
      alerts
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Dynamic fungal disease risk evaluation
 * POST /api/weather/risk-assessment
 */
const assessRisk = async (req, res, next) => {
  try {
    const { temperature, humidity, rainMm, rainRisk } = req.body;

    if (temperature === undefined || humidity === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Temperature and humidity values are required for disease risk assessment.'
      });
    }

    const rainfall = rainMm !== undefined ? Number(rainMm) : (rainRisk ? 1.5 : 0);

    const evaluation = weatherService.evaluateDiseaseRisks(
      Number(temperature),
      Number(humidity),
      rainfall
    );

    return res.status(200).json({
      success: true,
      input: {
        temperature: Number(temperature),
        humidity: Number(humidity),
        rainMm: rainfall
      },
      evaluation
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getWeatherIntelligence,
  getAlerts,
  assessRisk
};
