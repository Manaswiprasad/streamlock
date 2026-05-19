const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  salary: { type: Number, required: true },
  emis: { type: Number, required: true },
  expenses: {
    maintenance: { type: Number, default: 0 },
    electricity: { type: Number, default: 0 },
    food: { type: Number, default: 0 },
    groceries: { type: Number, default: 0 },
    transport: { type: Number, default: 0 },
    entertainment: { type: Number, default: 0 },
    savings: { type: Number, default: 0 },
    emergencyFund: { type: Number, default: 0 },
    insurance: { type: Number, default: 0 },
    miscellaneous: { type: Number, default: 0 },
  },
  aiSuggestions: [String],
  score: { type: Number }, // Financial health score
  timestamp: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Budget', budgetSchema);
