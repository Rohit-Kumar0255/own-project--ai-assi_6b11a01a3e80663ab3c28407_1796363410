const mongoose = require('mongoose');

const DiseaseDiagnosisSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Diagnosis must belong to a farmer']
    },
    cropRecordId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CropRecord',
      required: [true, 'Diagnosis must reference a crop plot']
    },
    imagePath: {
      type: String,
      required: [true, 'Uploaded leaf photograph path is required']
    },
    originalFilename: {
      type: String,
      default: ''
    },
    cropName: {
      type: String,
      default: 'Tomato'
    },
    diseaseName: {
      type: String,
      required: [true, 'Disease classification label is required']
    },
    diseaseClassId: {
      type: Number,
      required: [true, 'Disease class index is required']
    },
    confidenceScore: {
      type: Number,
      required: [true, 'Model confidence score is required'],
      min: 0,
      max: 1
    },
    confidenceTier: {
      type: String,
      enum: ['high', 'medium', 'low', 'HIGH', 'MEDIUM', 'LOW'],
      required: true
    },
    diagnosticStatus: {
      type: String,
      enum: [
        'CONFIRMED',
        'UNCERTAIN',
        'ESCALATED',
        'DEFINITIVE_PREDICTION',
        'UNCERTAIN_PREDICTION',
        'UNRELIABLE_PREDICTION'
      ],
      required: true
    },
    recommendedAction: {
      type: String,
      default: ''
    },
    classProbabilities: {
      type: Map,
      of: Number,
      default: {}
    },
    severityAssessment: {
      severityPercentage: {
        type: Number,
        default: 0
      },
      severityCategory: {
        type: String,
        enum: ['Healthy', 'Low', 'Moderate', 'High'],
        default: 'Healthy'
      },
      severityTierDescription: {
        type: String,
        default: ''
      },
      reliabilityScore: {
        type: Number,
        default: 1.0
      },
      overlayVisualizationPath: {
        type: String,
        default: ''
      }
    },
    weatherContext: {
      temperature: { type: Number, default: null },
      humidity: { type: Number, default: null },
      rainRisk: { type: Boolean, default: false },
      fungalRiskLevel: {
        type: String,
        enum: ['Low', 'Moderate', 'High'],
        default: 'Low'
      }
    },
    expertReviewRequested: {
      type: Boolean,
      default: false
    },
    expertReviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ExpertReview',
      default: null
    },
    farmerNotes: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

DiseaseDiagnosisSchema.index({ farmerId: 1, createdAt: -1 });
DiseaseDiagnosisSchema.index({ cropRecordId: 1 });
DiseaseDiagnosisSchema.index({ confidenceTier: 1 });

module.exports = mongoose.model('DiseaseDiagnosis', DiseaseDiagnosisSchema);
