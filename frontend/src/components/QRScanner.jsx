import React, { useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { X } from 'lucide-react';

const QRScanner = ({ onScanSuccess, onClose }) => {
  useEffect(() => {
    const scanner = new Html5QrcodeScanner('reader', {
      qrbox: {
        width: 250,
        height: 250,
      },
      fps: 10,
    }, false);

    scanner.render(onScanSuccess, (error) => {
      // console.warn(error);
    });

    return () => {
      scanner.clear().catch(error => {
        console.error("Failed to clear html5QrcodeScanner. ", error);
      });
    };
  }, [onScanSuccess]);

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
      backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 2000, 
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div className="glass-panel" style={{
        width: '90%', maxWidth: '500px', padding: '24px', position: 'relative'
      }}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="title" style={{fontSize: '20px', margin: 0}}>Scan UPI QR Code</h2>
          <button onClick={onClose} style={{background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer'}}>
            <X size={24} />
          </button>
        </div>
        <div id="reader" style={{width: '100%', borderRadius: '12px', overflow: 'hidden'}}></div>
        <p className="text-muted mt-4" style={{textAlign: 'center', fontSize: '14px'}}>
          Place the QR code inside the frame to scan.
        </p>
      </div>
    </div>
  );
};

export default QRScanner;
