import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { MessageCircle, X, Send, Bot, User, Mic, MicOff } from 'lucide-react';

const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Hi! I'm your StreamLock Assistant. How can I help you regarding payments, AutoPay, or account security today?", isBot: true }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-IN';

      recognition.onresult = (event) => {
        // Only take input if we are explicitly recording
        if (!isRecording) return;
        
        const transcript = Array.from(event.results)
          .map(result => result[0])
          .map(result => result.transcript)
          .join('');
        
        setInput(transcript);
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        setIsRecording(false);
      };

      recognition.onend = () => {
        if (isRecording) {
          recognition.start(); // Keep it alive if we haven't stopped it
        }
      };

      recognitionRef.current = recognition;
    }
    
    return () => {
      recognitionRef.current?.stop();
    };
  }, [isRecording]); // Re-bind when isRecording changes to ensure the handler has the right state

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      if (recognitionRef.current) {
        recognitionRef.current.start();
        setIsRecording(true);
      } else {
        alert("Voice recognition is not supported in this browser.");
      }
    }
  };

  const speakText = (text) => {
    if (!('speechSynthesis' in window)) return;

    // Build the utterance
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Function to set voice and speak
    const setVoiceAndSpeak = () => {
      const voices = window.speechSynthesis.getVoices();
      // Prioritize Indian English, then fallback to any English, then default
      const indianVoice = voices.find(v => v.lang.includes('en-IN'));
      const englishVoice = voices.find(v => v.lang.startsWith('en'));
      
      if (indianVoice) utterance.voice = indianVoice;
      else if (englishVoice) utterance.voice = englishVoice;
      
      window.speechSynthesis.speak(utterance);
    };

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    // If voices are already loaded, speak immediately
    if (window.speechSynthesis.getVoices().length > 0) {
      setVoiceAndSpeak();
    } else {
      // Otherwise wait for voices to load (common in some browsers)
      window.speechSynthesis.onvoiceschanged = () => {
        setVoiceAndSpeak();
        window.speechSynthesis.onvoiceschanged = null; // Clean up
      };
    }
  };

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { text: userMessage, isBot: false }]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await axios.post('http://localhost:5000/chatbot/query', 
        { query: userMessage },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );

      setMessages(prev => [...prev, { text: res.data.answer, isBot: true, interactive: res.data.interactive }]);
      speakText(res.data.answer);
    } catch (err) {
      setMessages(prev => [...prev, { text: "Sorry, I'm having trouble connecting to the server.", isBot: true }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInteractiveAction = async (action, value) => {
    if (action === 'autopay_toggle') {
      try {
        const res = await axios.post('http://localhost:5000/autopay/toggle', 
          { enable: value },
          { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
        );
        setMessages(prev => [...prev, { text: res.data.message, isBot: true }]);
      } catch (err) {
        setMessages(prev => [...prev, { text: "Action failed.", isBot: true }]);
      }
    }
  };

  const closeChat = () => {
    setIsOpen(false);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button 
        onClick={() => setIsOpen(true)}
        className="glass-panel"
        style={{
          position: 'fixed', bottom: '32px', right: '32px', 
          width: '60px', height: '60px', borderRadius: '30px',
          display: isOpen ? 'none' : 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))',
          color: '#fff', border: 'none', cursor: 'pointer', zIndex: 1000,
          boxShadow: '0 10px 25px rgba(59, 130, 246, 0.5)'
        }}
      >
        <MessageCircle size={30} />
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="glass-panel" style={{
          position: 'fixed', bottom: '32px', right: '32px',
          width: '380px', height: '600px',
          display: 'flex', flexDirection: 'column',
          zIndex: 1000, overflow: 'hidden',
          boxShadow: '0 10px 40px rgba(0,0,0,0.5)'
        }}>
          {/* Header */}
          <div style={{
            background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))',
            padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
          }}>
            <div className="flex items-center gap-4">
              <Bot size={24} color="#fff" />
              <h3 style={{color: '#fff', margin: 0, fontSize: '18px'}}>Assistant</h3>
            </div>
            <button onClick={closeChat} style={{background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer'}}>
              <X size={24} />
            </button>
          </div>

          {/* Messages */}
          <div style={{flexGrow: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px'}}>
            {messages.map((msg, idx) => (
              <div key={idx} style={{
                alignSelf: msg.isBot ? 'flex-start' : 'flex-end',
                maxWidth: '85%', display: 'flex', flexDirection: 'column', gap: '8px'
              }}>
                <div style={{
                  background: msg.isBot ? 'rgba(255,255,255,0.05)' : 'var(--primary-color)',
                  color: '#fff', padding: '12px 16px',
                  borderRadius: msg.isBot ? '16px 16px 16px 4px' : '16px 16px 4px 16px',
                  border: msg.isBot ? '1px solid var(--border-color)' : 'none',
                  fontSize: '14px', lineHeight: '1.5'
                }}>
                  {msg.text}
                </div>
                
                {msg.interactive === 'autopay_toggle' && (
                  <div className="flex gap-4 mt-4">
                    <button className="btn" style={{flex: 1, padding: '8px', fontSize: '14px'}} onClick={() => handleInteractiveAction('autopay_toggle', true)}>Yes, Enable</button>
                    <button className="btn btn-secondary" style={{flex: 1, padding: '8px', fontSize: '14px'}} onClick={() => handleInteractiveAction('autopay_toggle', false)}>No, Stop AutoPay</button>
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div style={{alignSelf: 'flex-start', background: 'rgba(255,255,255,0.05)', padding: '12px 16px', borderRadius: '16px 16px 16px 4px', fontSize: '14px', fontStyle: 'italic', color: 'var(--text-muted)'}}>
                Typing...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div style={{padding: '16px', borderTop: '1px solid rgba(255,255,255,0.1)'}}>
            <form onSubmit={handleSend} style={{display: 'flex', gap: '12px'}}>
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask something..." 
                style={{
                  flexGrow: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)',
                  borderRadius: '24px', padding: '10px 16px', color: '#fff', outline: 'none'
                }}
              />
              <button 
                type="button" 
                onClick={toggleRecording} 
                style={{
                  background: isRecording ? 'var(--error-color)' : 'rgba(255,255,255,0.05)', 
                  border: '1px solid var(--border-color)', borderRadius: '24px',
                  width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', cursor: 'pointer', transition: 'all 0.2s'
                }}
                title="Voice Input"
              >
                {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
              <button type="submit" disabled={isLoading} style={{
                background: 'var(--primary-color)', border: 'none', borderRadius: '24px',
                width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', cursor: 'pointer', opacity: isLoading ? 0.5 : 1
              }}>
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatbotWidget;
