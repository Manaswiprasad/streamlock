/**
 * AI Planner Service
 * Analyzes budget data and provides smart financial insights.
 */

exports.generateInsights = (data) => {
  const { salary, emis, expenses } = data;
  const remainingAfterEmi = salary - emis;
  const totalPlannedExpenses = Object.values(expenses).reduce((a, b) => a + b, 0);
  const totalSavings = (expenses.savings || 0) + (expenses.emergencyFund || 0);
  
  const suggestions = [];
  let score = 75; // Base score

  // 1. Check Savings Ratio (General Rule: 20% of net income should go to savings)
  const savingsRatio = totalSavings / remainingAfterEmi;
  if (savingsRatio < 0.2) {
    suggestions.push("Your savings ratio is below the recommended 20%. Try to reduce entertainment or lifestyle costs.");
    score -= 15;
  } else if (savingsRatio > 0.3) {
    suggestions.push("Excellent savings habit! You are building wealth faster than average.");
    score += 10;
  }

  // 2. Identify Overspending Categories
  if (expenses.food > remainingAfterEmi * 0.15) {
    suggestions.push("Food and dining expenses are high. Consider meal prepping to save up to 30% on groceries.");
    score -= 5;
  }

  if (expenses.entertainment > remainingAfterEmi * 0.1) {
    suggestions.push("Entertainment spending is slightly above the ideal threshold. Look for free local activities.");
    score -= 5;
  }

  // 3. Emergency Fund Check
  if (!expenses.emergencyFund || expenses.emergencyFund < salary * 0.05) {
    suggestions.push("Prioritize your Emergency Fund. Aim to have at least 6 months of expenses saved.");
    score -= 10;
  } else {
    suggestions.push("Good job on allocating to your Emergency Fund. Consistency is key.");
  }

  // 4. Overall Balance
  if (totalPlannedExpenses > remainingAfterEmi) {
    suggestions.push("CRITICAL: Your planned expenses exceed your remaining balance. Immediate budget cuts are required.");
    score = 30; // Force low score
  } else {
    const surplus = remainingAfterEmi - totalPlannedExpenses;
    if (surplus > remainingAfterEmi * 0.1) {
      suggestions.push(`You have a surplus of ${surplus.toFixed(2)}. Consider putting this into a high-yield investment or clearing debt.`);
    }
  }

  // Normalize score
  score = Math.max(0, Math.min(100, score));

  return { suggestions, score };
};
