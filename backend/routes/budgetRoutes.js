const express = require('express');
const { createBudget, getLatestBudget } = require('../controllers/budgetController');
const { authenticateToken } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/create', authenticateToken, createBudget);
router.get('/:userId', authenticateToken, getLatestBudget);

module.exports = router;
