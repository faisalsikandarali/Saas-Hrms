/**
 * AI Copilot Routes
 * Protected by JWT authentication
 */

const express = require('express');
const router = express.Router();
const aiCopilotController = require('../controllers/aiCopilotController');
const { authenticate } = require('../middleware/authMiddleware');

// Chat endpoint (requires authenticated user token)
router.post('/chat', authenticate, aiCopilotController.handleChatMessage);

// Status endpoint
router.get('/status', authenticate, aiCopilotController.getAIStatus);

module.exports = router;
