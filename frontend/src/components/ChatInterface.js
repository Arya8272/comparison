import React, { useState, useRef, useEffect } from 'react';
import { sendChatCommand } from '../services/api';

const ChatInterface = ({ datasetId, onCommandResult, columns }) => {
  const [command, setCommand] = useState('');
  const [messages, setMessages] = useState([]);
  const [processing, setProcessing] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendCommand = async () => {
    if (!command.trim() || !datasetId) return;

    const userMessage = { type: 'user', content: command, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setProcessing(true);

    try {
      const result = await sendChatCommand(command, datasetId);
      
      const botMessage = {
        type: 'bot',
        content: result.message,
        timestamp: new Date(),
        success: result.success
      };
      
      setMessages(prev => [...prev, botMessage]);
      
      if (result.success) {
        window.toast?.success('Command executed successfully!');
        if (onCommandResult) onCommandResult(result);
      } else {
        window.toast?.error('Command failed');
      }
    } catch (err) {
      const errorMessage = {
        type: 'bot',
        content: err.response?.data?.detail || 'Command failed',
        timestamp: new Date(),
        success: false
      };
      setMessages(prev => [...prev, errorMessage]);
      window.toast?.error('Command failed');
    } finally {
      setProcessing(false);
      setCommand('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendCommand();
    }
  };

  return (
    <div className="chat-container">
      <div className="messages-container">
        {messages.length === 0 && (
          <div className="welcome-message">
            <div className="bot-icon">🤖</div>
            <h4>Hi! I'm your AI data assistant</h4>
            <p>I can help you clean and transform your dataset. Try commands like:</p>
            <ul>
              <li>"Fill missing values in {columns?.[0] || 'column_name'} with mean"</li>
              <li>"Remove duplicate rows"</li>
              <li>"Replace negative values in {columns?.[0] || 'column_name'} with zero"</li>
              <li>"Standardize text in {columns?.[0] || 'column_name'} to lowercase"</li>
            </ul>
          </div>
        )}
        
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.type}`}>
            <div className="message-header">
              <span>{msg.type === 'user' ? '👤' : '🤖'}</span>
              <span className="message-sender">{msg.type === 'user' ? 'You' : 'AI Assistant'}</span>
              <span className="message-time">{msg.timestamp.toLocaleTimeString()}</span>
            </div>
            <div className={`message-content ${msg.success === false ? 'error' : ''}`}>
              {msg.content}
            </div>
          </div>
        ))}
        
        {processing && (
          <div className="message bot">
            <div className="message-header">
              <span>🤖</span>
              <span className="message-sender">AI Assistant</span>
            </div>
            <div className="message-content processing">
              <span className="spinner">⏳</span>
              Processing your command...
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      <div className="chat-input-container">
        <input
          type="text"
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your data transformation command..."
          disabled={!datasetId || processing}
          className="chat-input"
        />
        <button
          onClick={handleSendCommand}
          disabled={!command.trim() || !datasetId || processing}
          className="send-button"
        >
          ➤
        </button>
      </div>
      
      <style>{`
        .chat-container {
          height: 500px;
          display: flex;
          flex-direction: column;
        }
        
        .messages-container {
          flex: 1;
          padding: 1.5rem;
          overflow-y: auto;
          background: #fafafa;
        }
        
        .welcome-message {
          text-align: center;
          padding: 2rem;
          color: #718096;
        }
        
        .bot-icon {
          font-size: 32px;
          margin-bottom: 1rem;
        }
        
        .welcome-message h4 {
          margin: 0 0 0.5rem 0;
          color: #2d3748;
        }
        
        .welcome-message ul {
          text-align: left;
          max-width: 400px;
          margin: 1rem auto;
        }
        
        .message {
          margin-bottom: 1.5rem;
          max-width: 80%;
        }
        
        .message.user {
          margin-left: auto;
        }
        
        .message-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
          font-size: 0.875rem;
          color: #718096;
        }
        
        .message-content {
          padding: 1rem;
          border-radius: 12px;
          background: white;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        
        .message.user .message-content {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }
        
        .message-content.error {
          background: #fed7d7;
          color: #c53030;
        }
        
        .message-content.processing {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-style: italic;
        }
        
        .spinner {
          animation: spin 1s linear infinite;
        }
        
        .chat-input-container {
          display: flex;
          gap: 0.75rem;
          padding: 1.5rem;
          background: white;
          border-top: 1px solid #e2e8f0;
        }
        
        .chat-input {
          flex: 1;
          padding: 0.75rem 1rem;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          font-size: 1rem;
          transition: border-color 0.2s;
        }
        
        .chat-input:focus {
          outline: none;
          border-color: #667eea;
        }
        
        .send-button {
          padding: 0.75rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .send-button:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }
        
        .send-button:disabled {
          background: #cbd5e0;
          cursor: not-allowed;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default ChatInterface;