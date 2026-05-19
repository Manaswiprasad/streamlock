const mongoose = require('mongoose');

const chatbotDatasetSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true },
  category: { 
    type: String, 
    required: true
  }
}, { timestamps: true });

// Text index for standard searches if needed alongside natural matching
chatbotDatasetSchema.index({ question: 'text' });

module.exports = mongoose.model('ChatbotDataset', chatbotDatasetSchema);
