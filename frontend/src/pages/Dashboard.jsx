import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  Shield, Activity, RefreshCw, Smartphone, 
  Zap, Tv, CreditCard, Landmark, Repeat, 
  History, User as UserIcon, Settings, Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import TransactionList from '../components/TransactionList';

const Dashboard = () => {
  const [autoPayEnabled, setAutoPayEnabled] = useState(false);
  const [balance, setBalance] = useState(0);
  const [selectedService, setSelectedService] = useState(null);
  const [serviceInput, setServiceInput] = useState('');
  const [serviceAmount, setServiceAmount] = useState('');
  const [isServiceProcessing, setIsServiceProcessing] = useState(false);
  const [serviceStatus, setServiceStatus] = useState(null);

  const upiId = localStorage.getItem('upiId') || 'user@slock';

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await axios.get('http://localhost:5000/auth/user-status', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setBalance(res.data.balance);
    } catch (err) {
      console.error('Failed to fetch user data');
    }

    try {
      const res = await axios.get('http://localhost:5000/autopay', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setAutoPayEnabled(res.data.isEnabled);
    } catch (err) {
      console.error(err);
    }
  };

  const handleServiceClick = (service) => {
    setSelectedService(service);
    setServiceInput('');
    setServiceAmount('');
    setServiceStatus(null);
  };

  const executeServicePayment = () => {
    setIsServiceProcessing(true);
    // Simulate encryption and Kafka event processing
    setTimeout(() => {
      setIsServiceProcessing(false);
      setServiceStatus('Settled');
      fetchDashboardData();
      setTimeout(() => setSelectedService(null), 1500);
    }, 2000);
  };

  const ServiceNode = ({ icon: Icon, label, color, delay, onClick }) => (
    <motion.div 
      onClick={onClick}
      className="glass-panel service-node" 
      whileHover={{ scale: 1.05, backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
      whileTap={{ scale: 0.95 }}
      style={{
        padding: '20px 10px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        cursor: 'pointer',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        animation: `fadeInUp 0.5s ease-out ${delay}s both`
      }}
    >
      <div 
        style={{
          width: '50px',
          height: '50px',
          borderRadius: '14px',
          background: `rgba(${color}, 0.1)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: `rgb(${color})`,
          boxShadow: `0 8px 16px rgba(${color}, 0.15)`
        }}
      >
        <Icon size={24} />
      </div>
      <span style={{fontSize: '12px', fontWeight: '500', textAlign: 'center', color: 'var(--text-main)'}}>{label}</span>
    </motion.div>
  );

  return (
    <div style={{maxWidth: '1200px', margin: '0 auto'}}>
      {/* Wallet Banner */}
      <div className="glass-panel" style={{
        background: 'linear-gradient(135deg, var(--panel-bg), rgba(59, 130, 246, 0.1))',
        padding: '32px',
        marginBottom: '32px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderLeft: '4px solid var(--primary-color)'
      }}>
        <div>
          <p className="subtitle" style={{marginBottom: '8px'}}>Available Balance</p>
          <h1 style={{fontSize: '48px', fontWeight: '800', letterSpacing: '-0.03em'}}>
            ₹{balance.toLocaleString()}
          </h1>
          <div className="flex gap-4 mt-4">
            <span className="vpn-status">Network Secure</span>
            <span style={{color: 'var(--text-muted)', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px'}}>
              <Lock size={12} /> Encrypted Terminal
            </span>
          </div>
        </div>
        <div style={{textAlign: 'right'}}>
          <p className="subtitle" style={{marginBottom: '8px'}}>Node Identifier</p>
          <code style={{fontSize: '18px', color: 'var(--primary-color)', background: 'rgba(59, 130, 246, 0.1)', padding: '4px 12px', borderRadius: '6px'}}>
            {upiId}
          </code>
        </div>
      </div>

      {/* Services Hub Grid */}
      <h2 className="title" style={{fontSize: '20px', marginBottom: '20px'}}>Services Hub</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6" style={{marginBottom: '40px'}}>
        <ServiceNode icon={Smartphone} label="Mobile" color="59, 130, 246" delay={0.1} onClick={() => handleServiceClick({name: 'Mobile Node', label: 'Mobile Recharge', color: '59, 130, 246'})} />
        <ServiceNode icon={Zap} label="Electricity" color="245, 158, 11" delay={0.2} onClick={() => handleServiceClick({name: 'Power Grid', label: 'Electricity Bill', color: '245, 158, 11'})} />
        <ServiceNode icon={Tv} label="DTH" color="239, 68, 68" delay={0.3} onClick={() => handleServiceClick({name: 'DTH Satellite', label: 'DTH Link', color: '239, 68, 68'})} />
        <ServiceNode icon={CreditCard} label="Credit Card" color="139, 92, 246" delay={0.4} onClick={() => handleServiceClick({name: 'Finance Node', label: 'Credit Card Pay', color: '139, 92, 246'})} />
        <ServiceNode icon={Landmark} label="Bank Transfer" color="16, 185, 129" delay={0.5} onClick={() => handleServiceClick({name: 'Bank Protocol', label: 'Bank Sync', color: '16, 185, 129'})} />
        <ServiceNode icon={Repeat} label="AutoPay" color="236, 72, 153" delay={0.6} onClick={() => handleServiceClick({name: 'AutoPay Sync', label: 'System Repeat', color: '236, 72, 153'})} />
      </div>

      <AnimatePresence>
        {selectedService && (
          <div style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center',
            backdropFilter: 'blur(8px)'
          }}>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="glass-panel" 
              style={{padding: '32px', width: '90%', maxWidth: '450px', borderTop: `4px solid rgb(${selectedService.color})`}}
            >
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="title" style={{fontSize: '22px', marginBottom: '4px'}}>{selectedService.label}</h2>
                  <p className="subtitle" style={{margin: 0}}>{selectedService.name} - Tunnel Protocol</p>
                </div>
                <button 
                  onClick={() => setSelectedService(null)}
                  style={{background: 'rgba(255,255,255,0.05)', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '20px', width: '30px', height: '30px', borderRadius: '50%'}}
                >&times;</button>
              </div>

              {serviceStatus ? (
                <div style={{textAlign: 'center', padding: '40px 0'}}>
                  <div className="vpn-success-icon">✓</div>
                  <h3 className="title" style={{fontSize: '20px', color: 'var(--accent-color)'}}>Transaction Settled</h3>
                  <p className="text-muted">Broadcast successful via Kafka Node</p>
                </div>
              ) : (
                <>
                  <label className="text-muted" style={{display: 'block', marginBottom: '8px', fontSize: '13px'}}>NODE IDENTIFIER (CONSUMER ID / NO.)</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="Enter identification..."
                    value={serviceInput}
                    onChange={(e) => setServiceInput(e.target.value)}
                    style={{fontFamily: 'monospace'}}
                  />

                  <label className="text-muted" style={{display: 'block', marginBottom: '8px', fontSize: '13px', marginTop: '8px'}}>SETTLEMENT AMOUNT (₹)</label>
                  <input 
                    type="number" 
                    className="input-field" 
                    placeholder="0.00"
                    value={serviceAmount}
                    onChange={(e) => setServiceAmount(e.target.value)}
                  />

                  <button 
                    className="btn" 
                    style={{width: '100%', marginTop: '16px', height: '50px', fontSize: '16px'}}
                    onClick={executeServicePayment}
                    disabled={!serviceInput || !serviceAmount || isServiceProcessing}
                  >
                    {isServiceProcessing ? 'Initializing Tunnel...' : 'Complete Node Sync'}
                  </button>
                  <p style={{fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', marginTop: '12px'}}>
                    Payment will be settled instantly and broadcasted across the decentralized stream.
                  </p>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex gap-6 wrap md:flex-nowrap" style={{marginBottom: '40px'}}>
        {/* Quick Actions */}
        <div className="glass-panel" style={{flex: 1, padding: '24px'}}>
          <h3 className="title" style={{fontSize: '18px', marginBottom: '20px'}}>System Control</h3>
          <div className="flex-col gap-4">
            <button className="btn btn-secondary flex items-center justify-between" style={{width: '100%', padding: '16px'}}>
              <div className="flex items-center gap-3">
                <History size={18} />
                <span>Transaction Logs</span>
              </div>
              <Activity size={16} />
            </button>
            <button className="btn btn-secondary flex items-center justify-between" style={{width: '100%', padding: '16px', marginTop: '12px'}}>
              <div className="flex items-center gap-3">
                <UserIcon size={18} />
                <span>Node Profile</span>
              </div>
              <Settings size={16} />
            </button>
          </div>
        </div>

        {/* Kafka stream status */}
        <div className="glass-panel" style={{width: '350px', padding: '24px'}}>
          <h3 className="title" style={{fontSize: '18px', marginBottom: '16px'}}>Network Protocol</h3>
          <div className="flex-col gap-4">
            <div className="flex justify-between items-center mb-4">
              <span className="text-muted">Kafka Sync</span>
              <span style={{color: 'var(--accent-color)'}}>Online</span>
            </div>
            <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500" style={{width: '85%'}}></div>
            </div>
            <p className="subtitle mt-4">Stream Latency: 42ms</p>
          </div>
        </div>
      </div>

      {/* Transactions */}
      <div className="glass-panel" style={{padding: '32px'}}>
        <h2 className="title" style={{fontSize: '20px'}}>Recent Settlements</h2>
        <TransactionList />
      </div>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .service-node:hover {
          background: rgba(255, 255, 255, 0.05);
          transform: translateY(-5px);
          border-color: var(--primary-color);
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
