const express = require('express');
const { sendRegistrationOtp, register, login, setup2FA, verifyVpnKey, setUpiPin, getUserStatus } = require('../controllers/authController');
const { authenticateToken } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/send-registration-otp', sendRegistrationOtp);
router.post('/register', register);
router.post('/login', login);
router.post('/setup-2fa', setup2FA);
router.post('/verify-vpn', verifyVpnKey); 
router.post('/set-upi-pin', setUpiPin);
router.get('/user-status', authenticateToken, getUserStatus);

module.exports = router;
