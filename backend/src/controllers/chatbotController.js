const conversationEngine = require('../services/conversationEngine');
const { ChatMessage, User, WeatherAlert } = require('../models');

/**
 * Handle Farmer Chat Message with Context Awareness & Language Understanding
 * POST /api/chatbot/message
 */
const sendMessage = async (req, res, next) => {
  try {
    const { message, conversationId = 'default', language = 'en', district } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a message or question.'
      });
    }

    const farmerId = req.user ? req.user.id : null;
    const userDistrict = district || (req.user ? req.user.district : 'Nashik');

    // 1. Process query with Natural Language Engine & Context
    const engineResult = await conversationEngine.processQuery({
      text: message.trim(),
      farmerId,
      userDistrict,
      language
    });

    // 2. Persist to MongoDB ChatMessage if user is authenticated
    if (farmerId) {
      // Save User Message
      await ChatMessage.create({
        farmerId,
        conversationId,
        sender: 'user',
        message: message.trim(),
        language: engineResult.language,
        detectedIntent: engineResult.intent,
        context: engineResult.referencedContext
      });

      // Save Assistant Response
      await ChatMessage.create({
        farmerId,
        conversationId,
        sender: 'assistant',
        message: engineResult.reply,
        language: engineResult.language,
        detectedIntent: engineResult.intent,
        context: engineResult.referencedContext
      });
    }

    return res.status(200).json({
      success: true,
      query: message,
      reply: engineResult.reply,
      speakableText: engineResult.speakableText,
      intent: engineResult.intent,
      language: engineResult.language,
      referencedContext: engineResult.referencedContext
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Retrieve Chat History for Authenticated Farmer
 * GET /api/chatbot/history
 */
const getChatHistory = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(200).json({ success: true, count: 0, messages: [] });
    }

    const conversationId = req.query.conversationId || 'default';
    const limit = parseInt(req.query.limit, 10) || 50;

    const messages = await ChatMessage.find({
      farmerId: req.user.id,
      conversationId
    })
      .sort({ createdAt: 1 })
      .limit(limit);

    return res.status(200).json({
      success: true,
      count: messages.length,
      messages
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Clear Chat History (User Privacy & Consent Control)
 * DELETE /api/chatbot/history
 */
const clearChatHistory = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    const conversationId = req.query.conversationId || 'default';

    const result = await ChatMessage.deleteMany({
      farmerId: req.user.id,
      conversationId
    });

    return res.status(200).json({
      success: true,
      message: 'Chat history cleared successfully in accordance with your privacy controls.',
      deletedCount: result.deletedCount
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get Active Farmer Context (Latest Diagnosis & Weather)
 * GET /api/chatbot/context
 */
const getChatContext = async (req, res, next) => {
  try {
    const farmerId = req.user ? req.user.id : null;
    const context = await conversationEngine.getFarmerContext(farmerId);
    const district = req.user ? req.user.district : 'Nashik';

    const weatherAlert = await WeatherAlert.findOne({
      district: new RegExp(`^${district}$`, 'i'),
      isActive: true
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      context,
      district,
      weatherAlert
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  sendMessage,
  getChatHistory,
  clearChatHistory,
  getChatContext
};
