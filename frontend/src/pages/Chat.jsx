import React from 'react';
import ChatbotWidget from '../components/ChatbotWidget';

const Chat = () => {
  return (
    <div style={{ height: 'calc(100vh - 64px)' }}>
      <h1 className="title" style={{fontSize: '32px'}}>Assistant Chat</h1>
      <p className="subtitle">Ask our AI assistant about transactions, autopay, VPN issues, or anything else.</p>
      
      {/* Reusing the widget logic but forcing it open/large in a real scenario. 
          For simplicity, we just render the widget normally here, but it could be adapted to full size. */}
      <div className="glass-panel" style={{ height: '70vh', position: 'relative', overflow: 'hidden' }}>
        <div style={{ padding: '24px', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
           <p className="text-muted text-center">Use the chat bubble on the bottom right to interact with the assistant.</p>
        </div>
      </div>
    </div>
  );
};

export default Chat;
