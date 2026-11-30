const mongoose = require('mongoose');

const RecoveryMonitoringSchema = new mongoose.Schema(
  {
    diagnosisId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DiseaseDiagnosis',
      required: [true, 'Recovery checkpoint must link to an initial diagnosis']
    },
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recovery record must belong to a farmer']
    },
    cropRecordId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CropRecord',
      required: [true, 'Recovery record must link to a crop plot']
    },
    checkpointNumber: {
      type: Number,
      required: [true, 'Checkpoint number is required'],
      min: 1
    },
    daysSinceDiagnosis: {
      type: Number,
      default: 0
    },
    followUpImagePath: {
      type: String,
      required: [true, 'Follow-up leaf photograph path is required']
    },
    severityPercentage: {
      type: Number,
      required: [true, 'Measured severity percentage is required']
    },
    severityCategory: {
      type: String,
      enum: ['Healthy', 'Low', 'Moderate', 'High'],
      required: true
    },
    severityDelta: {
      type: Number,
      required: [true, 'Severity delta compared to baseline is required']
    },
    observationStatus: {
      type: String,
      enum: ['improving', 'stagnant', 'deteriorating'],
      required: true
    },
    overlayVisualizationPath: {
      type: String,
      default: ''
    },
    farmerNotes: {
      type: String,
      trim: true,
      default: ''
    },
    appliedTreatmentNotes: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

RecoveryMonitoringSchema.index({ diagnosisId: 1, checkpointNumber: 1 }, { unique: true });
RecoveryMonitoringSchema.index({ farmerId: 1 });

module.exports = mongoose.model('RecoveryMonitoring', RecoveryMonitoringSchema);
