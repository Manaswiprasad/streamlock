import React, { useState } from 'react';
import axios from 'axios';
import { QrCode, ShieldCheck, Lock, ArrowRight } from 'lucide-react';
import QRScanner from '../components/QRScanner';

const Payment = () => {
  const [amount, setAmount] = useState('');
  const [receiverPhoneNumber, setReceiverPhoneNumber] = useState('');
  const [description, setDescription] = useState('');
  const [upiPin, setUpiPin] = useState('');
  const [useVpn, setUseVpn] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setShowPinModal(true); // Open PIN modal first
  };

  const confirmPayment = async () => {
    setIsProcessing(true);
    setStatusMsg('');
    setErrorMsg('');

    try {
      const headers = {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      };

      if (useVpn) {
        headers['x-vpn-secure'] = 'true';
      }

      const res = await axios.post('http://localhost:5000/payment/initiate', {
        amount: Number(amount),
        description,
        receiverPhoneNumber: receiverPhoneNumber,
        upiPin
      }, { headers });

      setStatusMsg(res.data.message);
      setAmount('');
      setReceiverPhoneNumber('');
      setDescription('');
      setUpiPin('');
      setShowPinModal(false);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.response?.data?.error || 'Payment failed');
      setShowPinModal(false);
    } finally {
      setIsProcessing(false);
    }
  };

  const onScanSuccess = (decodedText) => {
    // Handle standard upi://pay?pa=... logic or raw phone number
    try {
      if (decodedText.startsWith('upi://')) {
        const url = new URL(decodedText);
        const pa = url.searchParams.get('pa');
        const am = url.searchParams.get('am');
        if (pa) setReceiverPhoneNumber(pa);
        if (am) setAmount(am);
      } else {
        setReceiverPhoneNumber(decodedText);
      }
      setShowScanner(false);
    } catch (e) {
      setReceiverPhoneNumber(decodedText);
      setShowScanner(false);
    }
  };

  return (
    <div>
      <h1 className="title" style={{fontSize: '32px'}}>Initiate Payment</h1>
      
      <div className="glass-panel" style={{padding: '32px', maxWidth: '600px'}}>
        <div className="flex justify-between items-center mb-6">
          <p className="subtitle" style={{margin: 0}}>Send funds securely over the decentralized Kafka stream.</p>
          <button 
            className="btn btn-secondary flex items-center gap-2" 
            style={{padding: '8px 16px'}}
            onClick={() => setShowScanner(true)}
          >
            <QrCode size={18} />
            Scan QR
          </button>
        </div>

        {statusMsg && <div className="text-success" style={{padding: '12px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '8px', marginBottom: '16px'}}>{statusMsg}</div>}
        {errorMsg && <div className="text-error" style={{padding: '12px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', marginBottom: '16px'}}>{errorMsg}</div>}

        <form onSubmit={handlePaymentSubmit}>
          <label className="text-muted" style={{display: 'block', marginBottom: '8px', fontSize: '14px'}}>Receiver Mobile Number</label>
          <input 
            type="text" 
            maxLength="10"
            placeholder="e.g. 9876543210" 
            className="input-field" 
            value={receiverPhoneNumber} 
            onChange={(e) => setReceiverPhoneNumber(e.target.value.replace(/\D/g, ''))} 
            required 
          />

          <label className="text-muted" style={{display: 'block', marginBottom: '8px', fontSize: '14px'}}>Amount (INR)</label>
          <input 
            type="number" 
            placeholder="0.00" 
            className="input-field" 
            value={amount} 
            onChange={(e) => setAmount(e.target.value)} 
            required 
            min="1"
          />

          <label className="text-muted" style={{display: 'block', marginBottom: '8px', fontSize: '14px'}}>Description (Optional)</label>
          <input 
            type="text" 
            placeholder="What is this for?" 
            className="input-field" 
            value={description} 
            onChange={(e) => setDescription(e.target.value)} 
          />

          <div className="flex items-center gap-4" style={{marginBottom: '24px', marginTop: '8px'}}>
            <input 
              type="checkbox" 
              id="vpnToggle" 
              checked={useVpn} 
              onChange={(e) => setUseVpn(e.target.checked)} 
              style={{width: '18px', height: '18px', accentColor: 'var(--primary-color)'}}
            />
            <label htmlFor="vpnToggle" className="text-main" style={{cursor: 'pointer'}}>Simulate Enterprise VPN Connection</label>
          </div>

          <button type="submit" className="btn" style={{width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'}}>
            Next <ArrowRight size={18} />
          </button>
        </form>
      </div>

      {showScanner && (
        <QRScanner 
          onScanSuccess={onScanSuccess} 
          onClose={() => setShowScanner(false)} 
        />
      )}

      {showPinModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 3000, 
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div className="glass-panel" style={{width: '90%', maxWidth: '400px', padding: '32px', textAlign: 'center'}}>
            <Lock size={48} color="var(--accent-color)" style={{marginBottom: '16px'}} />
            <h2 className="title" style={{fontSize: '24px'}}>Enter secure PIN</h2>
            <p className="text-muted mb-6">Authorize payment of ₹{amount} to {receiverPhoneNumber}</p>
            
            <input 
              type="password" 
              maxLength="4"
              autoFocus
              className="input-field"
              style={{textAlign: 'center', letterSpacing: '12px', fontSize: '32px', marginBottom: '24px'}}
              value={upiPin}
              onChange={(e) => setUpiPin(e.target.value.replace(/\D/g, ''))}
            />

            <div className="flex gap-4">
              <button 
                className="btn btn-secondary" 
                style={{flex: 1}} 
                onClick={() => { setShowPinModal(false); setUpiPin(''); }}
              >
                Cancel
              </button>
              <button 
                className="btn" 
                style={{flex: 1}} 
                disabled={upiPin.length < 4 || isProcessing}
                onClick={confirmPayment}
              >
                {isProcessing ? 'Verifying...' : 'Pay Now'}
              </button>
            </div>
            
            <div className="mt-8 flex items-center justify-center gap-2 text-muted" style={{fontSize: '12px'}}>
              <ShieldCheck size={14} />
              Secure Decentralized Settlement
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payment;
