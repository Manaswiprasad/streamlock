const express = require('express');
const { toggleAutoPay, getAutoPaySettings } = require('../controllers/autopayController');
const { authenticateToken } = require('../middleware/authMiddleware');
const router = express.Router();

router.use(authenticateToken);

router.post('/toggle', toggleAutoPay);
router.get('/', getAutoPaySettings);

module.exports = router;
