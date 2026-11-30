const mongoose = require('mongoose');

const WeatherAlertSchema = new mongoose.Schema(
  {
    district: {
      type: String,
      required: [true, 'District name is required'],
      trim: true,
      index: true
    },
    state: {
      type: String,
      default: 'Maharashtra',
      trim: true
    },
    temperature: {
      type: Number,
      required: true
    },
    humidity: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    rainRisk: {
      type: Boolean,
      default: false
    },
    fungalRiskLevel: {
      type: String,
      enum: ['Low', 'Moderate', 'High'],
      default: 'Low'
    },
    alertMessage: {
      type: String,
      required: [true, 'Alert message is required'],
      trim: true
    },
    actionableAdvice: {
      type: String,
      required: [true, 'Actionable advisory is required'],
      trim: true
    },
    diseaseRisks: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },
    guardrailDisclaimer: {
      type: String,
      default: 'Advisory Notice: Environmental disease risk scores assess microclimate favorability for pathogen development, NOT a confirmed crop disease diagnosis. Field scouting and leaf photo verification are required before applying chemical treatments.'
    },
    isConfirmedDiseaseDiagnosis: {
      type: Boolean,
      default: false
    },
    validUntil: {
      type: Date,
      default: () => new Date(Date.now() + 48 * 60 * 60 * 1000) // 48 hours validity default
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

WeatherAlertSchema.index({ district: 1, isActive: 1 });

module.exports = mongoose.model('WeatherAlert', WeatherAlertSchema);
