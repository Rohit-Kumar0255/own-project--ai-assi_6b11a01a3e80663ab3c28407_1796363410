const mongoose = require('mongoose');

const ChatMessageSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Chat message must belong to a user'],
      index: true
    },
    conversationId: {
      type: String,
      default: 'default',
      index: true
    },
    sender: {
      type: String,
      enum: ['user', 'assistant'],
      required: true
    },
    message: {
      type: String,
      required: [true, 'Message content is required'],
      trim: true
    },
    language: {
      type: String,
      enum: ['en', 'hi', 'mr', 'te', 'ta', 'kn', 'bn'],
      default: 'en'
    },
    detectedIntent: {
      type: String,
      default: 'general'
    },
    context: {
      cropType: { type: String, default: 'Tomato' },
      diseaseName: { type: String, default: null },
      recentSeverity: { type: Number, default: null },
      district: { type: String, default: 'Nashik' }
    }
  },
  {
    timestamps: true
  }
);

ChatMessageSchema.index({ farmerId: 1, conversationId: 1, createdAt: 1 });

module.exports = mongoose.model('ChatMessage', ChatMessageSchema);
