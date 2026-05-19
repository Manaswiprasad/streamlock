import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
  LineChart, Line
} from 'recharts';
import { 
  Brain, ChevronRight, ChevronLeft, Wallet, 
  ArrowRight, ShieldCheck, TrendingUp, AlertCircle 
} from 'lucide-react';

const CATEGORIES = [
  { id: 'maintenance', label: 'Home Maintenance', icon: '🏠' },
  { id: 'electricity', label: 'Electricity Bill', icon: '⚡' },
  { id: 'food', label: 'Dining & Food', icon: '🍔' },
  { id: 'groceries', label: 'Monthly Groceries', icon: '🛒' },
  { id: 'transport', label: 'Transport/Fuel', icon: '🚗' },
  { id: 'entertainment', label: 'Entertainment', icon: '🎬' },
  { id: 'savings', label: 'Regular Savings', icon: '💰' },
  { id: 'emergencyFund', label: 'Emergency Fund', icon: '🚨' },
  { id: 'insurance', label: 'Insurance Premiums', icon: '🛡️' },
  { id: 'miscellaneous', label: 'Miscellaneous', icon: '📦' }
];

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#84cc16', '#a855f7', '#6366f1'];

const SmartBudget = () => {
  const [step, setStep] = useState(0); // 0: Initial, 1-10: Questions, 11: Summary
  const [salary, setSalary] = useState('');
  const [emis, setEmis] = useState('');
  const [expenses, setExpenses] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const remainingBalance = (parseFloat(salary) || 0) - (parseFloat(emis) || 0);
  const totalPlanned = Object.values(expenses).reduce((a, b) => a + (parseFloat(b) || 0), 0);
  const isOverBudget = totalPlanned > remainingBalance;

  const handleNext = () => setStep(s => s + 1);
  const handleBack = () => setStep(s => s - 1);

  const handleExpenseChange = (id, val) => {
    setExpenses(prev => ({ ...prev, [id]: val }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:5000/budget/create', {
        salary: parseFloat(salary),
        emis: parseFloat(emis),
        expenses: Object.keys(expenses).reduce((acc, k) => ({ ...acc, [k]: parseFloat(expenses[k]) }), {})
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResult(res.data);
      setStep(11);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to process budget');
    } finally {
      setLoading(false);
    }
  };

  // Chart Data Preparation
  const pieData = CATEGORIES.map((cat, i) => ({
    name: cat.label,
    value: parseFloat(expenses[cat.id]) || 0
  })).filter(d => d.value > 0);

  const barData = CATEGORIES.map(cat => ({
    name: cat.label.split(' ')[0],
    amount: parseFloat(expenses[cat.id]) || 0
  }));

  const projectionData = Array.from({ length: 6 }, (_, i) => {
    const monthlySavings = (parseFloat(expenses.savings) || 0) + (parseFloat(expenses.emergencyFund) || 0);
    return {
      month: `Month ${i + 1}`,
      savings: monthlySavings * (i + 1)
    };
  });

  return (
    <div className="budget-planner-container">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 glass-panel" style={{borderRadius: '12px', background: 'var(--primary-color)'}}>
          <Brain color="white" size={28} />
        </div>
        <div>
          <h1 className="title" style={{marginBottom: 0}}>Smart Budget AI</h1>
          <p className="subtitle">AI-powered expenditure planning & roadmap</p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div 
            key="step0"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-panel p-8"
          >
            <h2 className="title" style={{fontSize: '22px'}}>Financial Base</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div>
                <label className="subtitle block mb-2">Total Monthly Salary</label>
                <div className="relative">
                  <span className="absolute left-4 top-3 text-muted">₹</span>
                  <input 
                    type="number" 
                    className="input-field" 
                    style={{paddingLeft: '32px'}}
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    placeholder="e.g. 75000"
                  />
                </div>
              </div>
              <div>
                <label className="subtitle block mb-2">Total Monthly EMIs</label>
                <div className="relative">
                  <span className="absolute left-4 top-3 text-muted">₹</span>
                  <input 
                    type="number" 
                    className="input-field" 
                    style={{paddingLeft: '32px'}}
                    value={emis}
                    onChange={(e) => setEmis(e.target.value)}
                    placeholder="e.g. 15000"
                  />
                </div>
              </div>
            </div>

            <div className="balance-card glass-panel p-6 mb-8" style={{background: 'rgba(59, 130, 246, 0.1)', borderColor: 'var(--primary-color)'}}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="subtitle" style={{marginBottom: '4px'}}>Remaining Balance</p>
                  <h3 style={{fontSize: '32px', fontWeight: '800', color: 'var(--primary-color)'}}>
                    ₹{remainingBalance.toLocaleString()}
                  </h3>
                </div>
                <Wallet size={40} color="var(--primary-color)" />
              </div>
              <div className="mt-4 h-2 bg-gray-700 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-blue-500" 
                  initial={{ width: 0 }}
                  animate={{ width: salary > 0 ? `${(remainingBalance / salary) * 100}%` : 0 }}
                />
              </div>
            </div>

            <button 
              className="btn w-full flex items-center justify-center gap-2" 
              disabled={!salary || remainingBalance <= 0}
              onClick={handleNext}
            >
              Start Allocation <ChevronRight size={20} />
            </button>
          </motion.div>
        )}

        {step >= 1 && step <= 10 && (
          <motion.div 
            key={`step${step}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="glass-panel p-8"
          >
            <div className="flex items-center justify-between mb-6">
              <span className="subtitle">Step {step} of 10</span>
              <div className="h-2 w-32 bg-gray-700 rounded-full">
                <div className="h-full bg-blue-500 rounded-full" style={{width: `${(step/10)*100}%`}} />
              </div>
            </div>

            <div className="flex items-center gap-4 mb-8">
              <span style={{fontSize: '40px'}}>{CATEGORIES[step-1].icon}</span>
              <div>
                <h2 className="title" style={{marginBottom: '4px', fontSize: '24px'}}>{CATEGORIES[step-1].label}</h2>
                <p className="subtitle">How much do you spend on this monthly?</p>
              </div>
            </div>

            <input 
              type="number" 
              autoFocus
              className="input-field" 
              style={{fontSize: '28px', textAlign: 'center', height: '80px'}}
              value={expenses[CATEGORIES[step-1].id] || ''}
              onChange={(e) => handleExpenseChange(CATEGORIES[step-1].id, e.target.value)}
              placeholder="0.00"
            />

            <div className="flex items-center justify-between mt-8 p-4 glass-panel" style={{borderColor: isOverBudget ? 'var(--error-color)' : 'var(--border-color)'}}>
              <div>
                <p className="subtitle" style={{marginBottom: 0}}>Running Total</p>
                <p style={{fontWeight: 700}}>₹{totalPlanned.toLocaleString()} / ₹{remainingBalance.toLocaleString()}</p>
              </div>
              {isOverBudget && (
                <div className="flex items-center gap-2 text-error">
                  <AlertCircle size={18} />
                  <span>Limit Exceeded</span>
                </div>
              )}
            </div>

            <div className="flex gap-4 mt-8">
              <button className="btn btn-secondary flex-1 flex items-center justify-center gap-2" onClick={handleBack}>
                <ChevronLeft size={20} /> Back
              </button>
              {step < 10 ? (
                <button className="btn flex-1 flex items-center justify-center gap-2" onClick={handleNext}>
                  Next Category <ChevronRight size={20} />
                </button>
              ) : (
                <button 
                  className="btn flex-1 flex items-center justify-center gap-2" 
                  disabled={loading}
                  onClick={handleSubmit}
                >
                  {loading ? 'Analyzing...' : 'Generate Plan'} <Brain size={20} />
                </button>
              )}
            </div>
          </motion.div>
        )}

        {step === 11 && result && (
          <motion.div 
            key="summary"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8"
          >
            {/* AI Insights Header */}
            <div className="glass-panel p-8" style={{borderLeft: '4px solid var(--primary-color)'}}>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <ShieldCheck size={32} color="var(--accent-color)" />
                  <h2 className="title" style={{marginBottom: 0}}>Financial Roadmap</h2>
                </div>
                <div className="text-right">
                  <p className="subtitle">Health Score</p>
                  <p style={{fontSize: '32px', fontWeight: 800, color: result.score > 70 ? 'var(--accent-color)' : 'var(--f59e0b)'}}>
                    {result.score}/100
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {result.aiSuggestions.map((s, i) => (
                  <motion.div 
                    key={i}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex gap-3 p-4 glass-panel"
                    style={{background: 'rgba(255,255,255,0.02)'}}
                  >
                    <ArrowRight size={18} className="mt-1" color="var(--primary-color)" />
                    <p>{s}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Visual Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="glass-panel p-6">
                <h3 className="title" style={{fontSize: '18px'}}>Expense Breakdown</h3>
                <div style={{height: '300px'}}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px' }}
                        itemStyle={{ color: '#fff' }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-panel p-6">
                <h3 className="title" style={{fontSize: '18px'}}>Allocation Analysis</h3>
                <div style={{height: '300px'}}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip 
                        contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px' }}
                      />
                      <Bar dataKey="amount" fill="var(--primary-color)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-panel p-6 lg:col-span-2">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="title" style={{fontSize: '18px'}}>6-Month Savings Projection</h3>
                  <TrendingUp color="var(--accent-color)" />
                </div>
                <div style={{height: '300px'}}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={projectionData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                      <XAxis dataKey="month" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip 
                        contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px' }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="savings" 
                        stroke="var(--accent-color)" 
                        strokeWidth={3} 
                        dot={{ fill: 'var(--accent-color)' }} 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <button 
              className="btn btn-secondary w-full"
              onClick={() => { setStep(0); setExpenses({}); setResult(null); }}
            >
              Restart Planning
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SmartBudget;
