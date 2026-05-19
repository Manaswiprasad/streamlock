const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { authenticator } = require('otplib');
const qrcode = require('qrcode');

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

// In-memory store for registration OTPs (Simulated)
const registrationOtps = new Map();

exports.sendRegistrationOtp = async (req, res) => {
  try {
    const { email, phoneNumber } = req.body;
    
    // Check if either email or phone is already taken
    const existingUser = await User.findOne({ $or: [{ email }, { phoneNumber }] });
    if (existingUser) return res.status(400).json({ message: 'User already exists with this email or phone number' });

    if (!phoneNumber || phoneNumber.length !== 10) {
      return res.status(400).json({ message: 'Valid 10-digit phone number is required' });
    }

    // Generate a TOTP secret for the user for Google Authenticator
    const secret = authenticator.generateSecret();
    const otpauthUrl = authenticator.keyuri(email, 'STREAMLOCK', secret);
    const qrCodeImage = await qrcode.toDataURL(otpauthUrl);

    // Save secret in memory for verification in next step
    registrationOtps.set(email, { secret, phoneNumber, timestamp: Date.now() });

    console.log(`[AUTH] TOTP Secret generated for ${email}. QR Code sent to frontend.`);
    
    res.json({ 
      message: 'Scan the QR code with Google Authenticator.',
      qrCode: qrCodeImage,
      secret: secret // Backup for manual entry
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.register = async (req, res) => {
  try {
    const { email, password, otp } = req.body;
    
    const savedOtpData = registrationOtps.get(email);
    if (!savedOtpData) {
      return res.status(400).json({ message: 'Session expired. Please restart registration.' });
    }

    // Verify TOTP using authenticator
    const isValid = authenticator.check(otp, savedOtpData.secret);
    if (!isValid) {
      return res.status(400).json({ message: 'Invalid Google Authenticator code' });
    }
    
    const phoneNumber = savedOtpData.phoneNumber; 
    registrationOtps.delete(email);

    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Generate UPI ID
    const handle = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
    const upiId = `${handle}@slock`;

    // Generate VPN Secret Key
    const vpnSecretKey = 'SL-' + Math.random().toString(36).substring(2, 10).toUpperCase() + '-' + Math.random().toString(36).substring(2, 6).toUpperCase();

    const newUser = new User({ 
      email, 
      password: hashedPassword, 
      phoneNumber,
      upiId,
      vpnSecretKey,
      isVpnActivated: true 
    });
    
    await newUser.save();
    res.status(201).json({ 
      message: 'User registered successfully!', 
      upiId,
      phoneNumber,
      vpnSecretKey 
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    res.json({
      message: 'Credentials verified. Please enter your VPN Secret Key.',
      userId: user._id,
      requiresVpnKey: true
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.setup2FA = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.isTwoFactorEnabled) {
      return res.status(400).json({ message: '2FA is already enabled' });
    }

    const secret = authenticator.generateSecret();
    user.twoFactorSecret = secret;
    await user.save();

    const otpauthUrl = authenticator.keyuri(user.email, 'DecentralizedPayment', secret);
    const qrCodeImage = await qrcode.toDataURL(otpauthUrl);

    res.json({ qrCodeUrl: qrCodeImage, secret });
  } catch (error) {
    console.error('Setup 2FA error:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.verifyVpnKey = async (req, res) => {
  try {
    const { userId, vpnSecretKey } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.vpnSecretKey !== vpnSecretKey) {
      return res.status(400).json({ message: 'Invalid VPN Secret Key' });
    }

    const jwtToken = jwt.sign({ userId: user._id, email: user.email }, JWT_SECRET, { expiresIn: '1d' });

    res.json({ 
      message: 'VPN Tunnel Established. Access Granted.', 
      token: jwtToken, 
      balance: user.balance,
      upiId: user.upiId,
      hasUpiPin: !!user.upiPin 
    });
  } catch (error) {
    console.error('Verify VPN Key error:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.setUpiPin = async (req, res) => {
  try {
    const { userId, upiPin } = req.body;
    if (!upiPin || upiPin.length < 4) {
      return res.status(400).json({ message: 'UPI PIN must be at least 4 digits' });
    }

    const hashedPin = await bcrypt.hash(upiPin, 10);
    await User.findByIdAndUpdate(userId, { upiPin: hashedPin });

    res.json({ message: 'UPI PIN set successfully! You can now make payments.' });
  } catch (error) {
    console.error('Set UPI PIN error:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.getUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({
      balance: user.balance,
      upiId: user.upiId,
      phoneNumber: user.phoneNumber,
      isVpnActivated: user.isVpnActivated
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
