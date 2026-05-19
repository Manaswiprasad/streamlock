import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [step, setStep] = useState(1); // 1: creds, 2: reg-otp, 3: reg-success, 4: vpn-login, 5: upi-pin
  const [vpnKey, setVpnKey] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [vpnInput, setVpnInput] = useState('');
  const [otp, setOtp] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [userId, setUserId] = useState('');
  const [upiPin, setUpiPinInput] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);

  const navigate = useNavigate();
  const API_URL = 'http://localhost:5000/auth';

  const handleCredentialSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (isLogin) {
        const res = await axios.post(`${API_URL}/login`, { email, password });
        setUserId(res.data.userId);
        setStep(4); // Ask for VPN Key
      } else {
        if (phoneNumber.length !== 10) {
          setError('Please enter a valid 10-digit mobile number');
          return;
        }
        const res = await axios.post(`${API_URL}/send-registration-otp`, { email, phoneNumber });
        if (res.data.qrCode) {
          setQrCode(res.data.qrCode);
          setSecretKey(res.data.secret);
        }
        setSuccess('Scan the QR code below to continue');
        setStep(2); // Ask for OTP
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await axios.post(`${API_URL}/register`, { email, password, otp });
      setVpnKey(res.data.vpnSecretKey);
      setUserId(res.data.userId); // Though we move to success step
      setStep(3); // Show VPN Key
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP');
    }
  };

  const handleVpnSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsConnecting(true);
    
    // Simulate connection delay for aesthetics
    setTimeout(async () => {
      try {
        const res = await axios.post(`${API_URL}/verify-vpn`, { userId, vpnSecretKey: vpnInput });
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('upiId', res.data.upiId);
        
        if (!res.data.hasUpiPin) {
          setStep(5);
        } else {
          navigate('/dashboard');
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Invalid VPN Secret Key');
        setIsConnecting(false);
      }
    }, 2000);
  };

  const handlePinSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await axios.post(`${API_URL}/set-upi-pin`, { userId, upiPin });
      setSuccess('UPI PIN set successfully!');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to set PIN');
    }
  };

  return (
    <div className="auth-container">
      <div className="glass-panel auth-card">
        <h1 className="title" style={{textAlign: 'center', marginBottom: '8px'}}>STREAMLOCK</h1>
        
        {step === 1 && <h2 className="title" style={{fontSize: '20px'}}>{isLogin ? 'Secure Gateway' : 'New Node Registration'}</h2>}
        {step === 2 && <h2 className="title" style={{fontSize: '20px'}}>Verify Identity</h2>}
        {step === 3 && <h2 className="title" style={{fontSize: '20px', color: 'var(--success-color)'}}>VPN Activated</h2>}
        {step === 4 && <h2 className="title" style={{fontSize: '20px'}}>Encryption Protocol</h2>}
        {step === 5 && <h2 className="title" style={{fontSize: '20px'}}>Finalizing Setup</h2>}

        {error && <p className="text-error" style={{textAlign: 'center'}}>{error}</p>}
        {success && step !== 3 && <p className="text-success" style={{marginBottom: '16px', textAlign: 'center'}}>{success}</p>}

        {step === 1 && (
          <form onSubmit={handleCredentialSubmit}>
            <input 
              type="email" 
              placeholder="System Email" 
              className="input-field" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
            />
            <input 
              type="password" 
              placeholder="Access Password" 
              className="input-field" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
            {!isLogin && (
              <input 
                type="text" 
                maxLength="10"
                placeholder="Mobile Number (10-digit)" 
                className="input-field" 
                value={phoneNumber} 
                onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))} 
                required 
              />
            )}
            <button type="submit" className="btn" style={{width: '100%', marginTop: '8px'}}>
              {isLogin ? 'Initialize Tunnel' : 'Request Access'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleOtpSubmit}>
            <p className="subtitle" style={{textAlign: 'center', marginBottom: '16px'}}>Link your mobile device with the <strong>STREAMLOCK Node</strong>.</p>
            
            {qrCode && (
              <div className="qr-container">
                <img src={qrCode} alt="TOTP QR Code" style={{width: '200px', height: '200px'}} />
              </div>
            )}

            <div style={{textAlign: 'center', marginBottom: '24px'}}>
              <p className="text-muted" style={{fontSize: '12px', marginBottom: '8px'}}>CAN'T SCAN? ENTER MANUALLY:</p>
              <div 
                className="secret-key-display" 
                style={{fontSize: '14px', padding: '8px', marginTop: '0', cursor: 'pointer', textTransform: 'uppercase'}}
                onClick={() => {
                  navigator.clipboard.writeText(secretKey);
                  alert('Secret Key copied to clipboard!');
                }}
              >
                {secretKey || 'LINKING NODE...'}
              </div>
            </div>

            <p className="subtitle" style={{textAlign: 'center'}}>Then enter the 6-digit code from the app:</p>
            <input 
              type="text" 
              placeholder="000000" 
              className="input-field" 
              style={{textAlign: 'center', letterSpacing: '4px', fontSize: '20px'}}
              value={otp} 
              onChange={(e) => setOtp(e.target.value)} 
              required 
            />
            <button type="submit" className="btn" style={{width: '100%'}}>Verify & Continue</button>
          </form>
        )}

        {step === 3 && (
          <div className="flex-col items-center">
            <div className="vpn-success-icon">✓</div>
            <p className="subtitle" style={{textAlign: 'center', color: '#fff'}}>Private VPN Key Generated. <strong>Save this!</strong> You will need it for every login.</p>
            <div className="secret-key-display">
              {vpnKey}
            </div>
            <button onClick={() => setIsLogin(true) || setStep(1)} className="btn btn-secondary" style={{width: '100%'}}>
              Back to Login
            </button>
          </div>
        )}

        {step === 4 && (
          <form onSubmit={handleVpnSubmit}>
            <p className="subtitle" style={{textAlign: 'center'}}>Identity verified. Establishing secure VPN tunnel...</p>
            {isConnecting ? (
              <div className="vpn-connecting">
                <div className="spinner"></div>
                <p>Establishing encrypted link...</p>
              </div>
            ) : (
              <>
                <input 
                  type="text" 
                  placeholder="Enter VPN Secret Key" 
                  className="input-field" 
                  style={{textAlign: 'center', fontFamily: 'monospace'}}
                  value={vpnInput} 
                  onChange={(e) => setVpnInput(e.target.value)} 
                  required 
                />
                <button type="submit" className="btn" style={{width: '100%'}}>Establish Connection</button>
              </>
            )}
          </form>
        )}

        {step === 5 && (
          <form onSubmit={handlePinSubmit}>
            <p className="subtitle" style={{textAlign: 'center'}}>One final step: Create a 4-digit secure UPI PIN for your transactions.</p>
            <input 
              type="password" 
              maxLength="4"
              placeholder="XXXX" 
              className="input-field" 
              style={{textAlign: 'center', letterSpacing: '8px', fontSize: '24px'}}
              value={upiPin} 
              onChange={(e) => setUpiPinInput(e.target.value.replace(/\D/g, ''))} 
              required 
            />
            <button type="submit" className="btn" style={{width: '100%'}}>Set UPI PIN</button>
          </form>
        )}

        {step === 1 && (
          <p className="text-muted mt-4" style={{textAlign: 'center', fontSize: '14px'}}>
            {isLogin ? "No access node? " : "Existing operator? "}
            <span 
              onClick={() => {setIsLogin(!isLogin); setError('');}} 
              style={{color: 'var(--primary-color)', cursor: 'pointer', fontWeight: '500'}}
            >
              {isLogin ? 'Register Node' : 'Initialize Login'}
            </span>
          </p>
        )}
      </div>
    </div>
  );
};

export default Auth;
