const mongoose = require('mongoose');

const autoPaySettingsSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  isEnabled: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('AutoPaySettings', autoPaySettingsSchema);
