import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, CreditCard, MessageSquare, LogOut, Brain } from 'lucide-react';

const Sidebar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/auth');
  };

  return (
    <div className="sidebar glass-panel" style={{borderRadius: 0, borderTop: 0, borderBottom: 0, borderLeft: 0}}>
      <div style={{marginBottom: '48px', padding: '0 16px'}}>
        <h2 style={{fontSize: '24px', fontWeight: '800', background: 'linear-gradient(to right, var(--primary-color), var(--secondary-color))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>
          STREAMLOCK
        </h2>
      </div>

      <nav style={{flexGrow: 1}}>
        <NavLink to="/dashboard" className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/payment" className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>
          <CreditCard size={20} />
          <span>Send Payment</span>
        </NavLink>
        <NavLink to="/budget" className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>
          <Brain size={20} />
          <span>Budget AI</span>
        </NavLink>
        <NavLink to="/chat" className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>
          <MessageSquare size={20} />
          <span>AI Assistant</span>
        </NavLink>
      </nav>

      <div style={{borderTop: '1px solid var(--border-color)', paddingTop: '24px'}}>
        <button onClick={handleLogout} className="nav-link" style={{width: '100%', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--error-color)'}}>
          <LogOut size={20} />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
