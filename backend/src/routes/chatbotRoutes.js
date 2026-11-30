const express = require('express');
const router = express.Router();
const {
  sendMessage,
  getChatHistory,
  clearChatHistory,
  getChatContext
} = require('../controllers/chatbotController');
const { authenticate, optionalAuthenticate } = require('../middleware/auth');

// Message endpoints (handles both /message and legacy /ask)
router.post('/message', optionalAuthenticate, sendMessage);
router.post('/ask', optionalAuthenticate, sendMessage);

// Context endpoint
router.get('/context', optionalAuthenticate, getChatContext);

// History management (Protected for authenticated farmer)
router.get('/history', authenticate, getChatHistory);
router.delete('/history', authenticate, clearChatHistory);

module.exports = router;
