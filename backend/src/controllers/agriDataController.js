const agriDataService = require('../services/agriDataService');

const getOverview = (req, res) => {
  res.status(200).json({
    success: true,
    data: agriDataService.getOverview()
  });
};

const getExtendedDiseases = (req, res) => {
  const diseases = agriDataService.getExtendedDiseases();
  res.status(200).json({ success: true, count: diseases.length, diseases });
};

const getPests = (req, res) => {
  const pests = agriDataService.getPests();
  res.status(200).json({ success: true, count: pests.length, pests });
};

const getFertilizers = (req, res) => {
  const schedule = agriDataService.getFertigationSchedule();
  res.status(200).json({ success: true, count: schedule.length, schedule });
};

const getVarieties = (req, res) => {
  const varieties = agriDataService.getVarieties();
  res.status(200).json({ success: true, count: varieties.length, varieties });
};

const getSchemes = (req, res) => {
  const schemes = agriDataService.getSchemes();
  res.status(200).json({ success: true, count: schemes.length, schemes });
};

const getCalendar = (req, res) => {
  const calendar = agriDataService.getSeasonalCalendar();
  res.status(200).json({ success: true, count: calendar.length, calendar });
};

const searchKnowledge = (req, res) => {
  const q = req.query.q || '';
  const results = agriDataService.searchKnowledge(q);
  res.status(200).json({ success: true, results });
};

module.exports = {
  getOverview,
  getExtendedDiseases,
  getPests,
  getFertilizers,
  getVarieties,
  getSchemes,
  getCalendar,
  searchKnowledge
};
