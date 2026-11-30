const mongoose = require('mongoose');

const TreatmentRecordSchema = new mongoose.Schema(
  {
    cropName: {
      type: String,
      default: 'Tomato',
      trim: true
    },
    diseaseName: {
      type: String,
      required: [true, 'Disease identifier name is required'],
      unique: true,
      trim: true
    },
    diseaseClassId: {
      type: Number,
      required: true
    },
    commonName: {
      type: String,
      required: true,
      trim: true
    },
    pathogen: {
      type: String,
      trim: true,
      default: ''
    },
    scientificName: {
      type: String,
      trim: true,
      default: ''
    },
    symptoms: {
      type: [String],
      default: []
    },
    causes: {
      type: [String],
      default: []
    },
    environmentalConditions: {
      type: String,
      default: ''
    },
    organicRemedy: {
      formulation: { type: String, default: '' },
      dosage: { type: String, default: '' },
      applicationMethod: { type: String, default: 'Foliar spray during early morning or late afternoon' },
      frequency: { type: String, default: 'Every 7-10 days' }
    },
    chemicalRemedy: {
      chemicalName: { type: String, default: '' },
      brandNames: { type: [String], default: [] },
      dosage: { type: String, default: '' },
      applicationMethod: { type: String, default: 'Thorough foliar coverage' },
      sprayIntervalDays: { type: Number, default: 10 },
      maxApplications: { type: Number, default: 3 }
    },
    culturalPractices: {
      type: [String],
      default: []
    },
    preventiveMeasures: {
      type: [String],
      default: []
    },
    safetyPrecautions: {
      type: [String],
      default: [
        'Wear protective gloves, mask, and glasses during preparation and spraying.',
        'Do not spray against the wind or during noon heat.',
        'Keep livestock and children away from sprayed plots for 48 hours.'
      ]
    },
    withdrawalDays: {
      type: Number,
      default: 7,
      min: 0
    },
    icarReference: {
      type: String,
      default: 'ICAR-IIHR Tomato Disease Management Package of Practices'
    },
    sourceUrl: {
      type: String,
      default: 'https://iihr.res.in'
    },
    verificationDate: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('TreatmentRecord', TreatmentRecordSchema);
