const express = require('express');
const { queryChatbot } = require('../controllers/chatbotController');
const { authenticateToken } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/query', authenticateToken, queryChatbot);

module.exports = router;
