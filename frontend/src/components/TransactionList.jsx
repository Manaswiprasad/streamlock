import React, { useEffect, useState } from 'react';
import axios from 'axios';

const TransactionList = () => {
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    fetchTransactions();
    // Poll every 3 seconds to catch Kafka asynchronous updates
    const interval = setInterval(fetchTransactions, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get('http://localhost:5000/payment/history', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setTransactions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'completed': return 'var(--accent-color)';
      case 'failed': return 'var(--error-color)';
      default: return '#eab308'; // warning yellow
    }
  };

  if (transactions.length === 0) {
    return <p className="text-muted">No transactions found.</p>;
  }

  return (
    <div style={{overflowX: 'auto'}}>
      <table style={{width: '100%', borderCollapse: 'collapse', textAlign: 'left'}}>
        <thead>
          <tr style={{borderBottom: '1px solid var(--border-color)'}}>
            <th style={{padding: '12px 16px', color: 'var(--text-muted)', fontWeight: '500'}}>ID / Date</th>
            <th style={{padding: '12px 16px', color: 'var(--text-muted)', fontWeight: '500'}}>Description</th>
            <th style={{padding: '12px 16px', color: 'var(--text-muted)', fontWeight: '500'}}>Amount</th>
            <th style={{padding: '12px 16px', color: 'var(--text-muted)', fontWeight: '500'}}>Status</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map(t => (
            <tr key={t._id} style={{borderBottom: '1px solid rgba(255,255,255,0.05)'}}>
              <td style={{padding: '16px'}}>
                <div style={{fontSize: '12px', fontFamily: 'monospace', color: 'var(--text-muted)'}}>{t._id.substring(0, 8)}...</div>
                <div style={{fontSize: '14px'}}>{new Date(t.createdAt).toLocaleDateString()}</div>
              </td>
              <td style={{padding: '16px'}}>
                <div style={{fontWeight: '500'}}>{t.upiId || 'Personal'}</div>
                <div style={{fontSize: '12px', color: 'var(--text-muted)'}}>{t.description || 'N/A'}</div>
              </td>
              <td style={{padding: '16px', fontWeight: '600', color: t.type === 'credit' ? 'var(--accent-color)' : '#fff'}}>
                {t.type === 'debit' ? '-' : '+'}₹{t.amount.toFixed(2)}
              </td>
              <td style={{padding: '16px'}}>
                <span style={{
                  padding: '4px 12px', 
                  borderRadius: '999px', 
                  fontSize: '12px', 
                  fontWeight: '600',
                  backgroundColor: `${getStatusColor(t.status)}20`,
                  color: getStatusColor(t.status)
                }}>
                  {t.status.toUpperCase()}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionList;
