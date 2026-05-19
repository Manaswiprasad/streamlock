const AutoPaySettings = require('../models/AutoPaySettings');

exports.toggleAutoPay = async (req, res) => {
  try {
    const { enable } = req.body; // Expects boolean
    const userId = req.user.userId;

    let settings = await AutoPaySettings.findOne({ userId });
    
    if (!settings) {
      settings = new AutoPaySettings({ userId, isEnabled: enable });
    } else {
      settings.isEnabled = enable;
    }

    await settings.save();
    
    res.json({ 
      message: `AutoPay has been ${enable ? 'enabled' : 'disabled'} successfully.`,
      isEnabled: settings.isEnabled 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAutoPaySettings = async (req, res) => {
  try {
    const userId = req.user.userId;
    const settings = await AutoPaySettings.findOne({ userId });
    res.json({ isEnabled: settings ? settings.isEnabled : false });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
