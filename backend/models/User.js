const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phoneNumber: { type: String, required: true, unique: true },
  upiId: { type: String, unique: true, sparse: true }, // sparse until it's generated for everyone
  upiPin: { type: String },
  twoFactorSecret: { type: String },
  isTwoFactorEnabled: { type: Boolean, default: false },
  vpnSecretKey: { type: String },
  isVpnActivated: { type: Boolean, default: false },
  balance: { type: Number, default: 10000 }, // Simulated balance
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
