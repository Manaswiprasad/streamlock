const Budget = require('../models/Budget');
const aiPlanner = require('../services/aiPlanner');

exports.createBudget = async (req, res) => {
  try {
    const { salary, emis, expenses } = req.body;
    const userId = req.user.userId; // Provided by auth middleware

    const { suggestions, score } = aiPlanner.generateInsights({ salary, emis, expenses });

    const newBudget = new Budget({
      userId,
      salary,
      emis,
      expenses,
      aiSuggestions: suggestions,
      score
    });

    await newBudget.save();
    res.status(201).json(newBudget);
  } catch (error) {
    console.error('Create Budget error:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.getLatestBudget = async (req, res) => {
  try {
    const userId = req.params.userId;
    const budget = await Budget.findOne({ userId }).sort({ createdAt: -1 });
    if (!budget) return res.status(404).json({ message: 'No budget plan found for this user' });
    res.json(budget);
  } catch (error) {
    console.error('Get Budget error:', error);
    res.status(500).json({ message: error.message });
  }
};
