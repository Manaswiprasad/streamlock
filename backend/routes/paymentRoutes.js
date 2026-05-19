const express = require('express');
const { initiatePayment, checkPaymentStatus, getTransactionHistory } = require('../controllers/paymentController');
const { authenticateToken } = require('../middleware/authMiddleware');
const vpnMiddleware = require('../middleware/vpnMiddleware');
const router = express.Router();

router.use(authenticateToken);

// Protect sensitive payment endpoints with VPN simulation
router.post('/initiate', vpnMiddleware, initiatePayment);
router.get('/status/:id', checkPaymentStatus);
router.get('/history', getTransactionHistory);

module.exports = router;
