const mongoose = require('mongoose');

const ExpertReviewSchema = new mongoose.Schema(
  {
    diagnosisId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DiseaseDiagnosis',
      required: [true, 'Expert review must link to a diagnosis']
    },
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Expert review must link to a farmer']
    },
    assignedExpertId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    status: {
      type: String,
      enum: ['pending', 'assigned', 'info_requested', 'in_review', 'completed'],
      default: 'pending'
    },
    escalationReason: {
      type: String,
      enum: ['low_confidence', 'medium_confidence', 'unclear_photo', 'unsupported_crop', 'farmer_request', 'unusual_symptoms', 'other'],
      default: 'farmer_request'
    },
    farmerQuery: {
      type: String,
      trim: true,
      default: ''
    },
    // Expert request for more information
    infoRequestedNotes: {
      type: String,
      trim: true,
      default: ''
    },
    infoRequestedAt: {
      type: Date,
      default: null
    },
    // Farmer response to info request
    farmerFollowUpResponse: {
      type: String,
      trim: true,
      default: ''
    },
    farmerFollowUpImage: {
      type: String,
      default: ''
    },
    farmerRespondedAt: {
      type: Date,
      default: null
    },
    // Expert diagnosis and prescription
    expertDiagnosis: {
      type: String,
      trim: true,
      default: ''
    },
    expertConfidence: {
      type: String,
      enum: ['high', 'moderate', 'tentative', 'unspecified'],
      default: 'unspecified'
    },
    severityCategory: {
      type: String,
      enum: ['Healthy', 'Low', 'Moderate', 'High', 'unspecified'],
      default: 'unspecified'
    },
    expertNotes: {
      type: String,
      trim: true,
      default: ''
    },
    recommendedTreatment: {
      type: String,
      trim: true,
      default: ''
    },
    reviewedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

ExpertReviewSchema.index({ status: 1 });
ExpertReviewSchema.index({ assignedExpertId: 1, status: 1 });
ExpertReviewSchema.index({ diagnosisId: 1 });
ExpertReviewSchema.index({ farmerId: 1, status: 1 });

module.exports = mongoose.model('ExpertReview', ExpertReviewSchema);
