import React, { useState } from 'react';
import FileUpload from './components/FileUpload';
import ChatInterface from './components/ChatInterface';
import DatasetPreview from './components/DatasetPreview';
import DataQuality from './components/DataQuality';
import './App.css';

// Simple toast notification
const showToast = (message, type = 'info') => {
  const toast = document.createElement('div');
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed; top: 20px; right: 20px; z-index: 1000;
    padding: 12px 20px; border-radius: 8px; color: white;
    background: ${type === 'error' ? '#f56565' : type === 'success' ? '#48bb78' : '#667eea'};
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  `;
  document.body.appendChild(toast);
  setTimeout(() => document.body.removeChild(toast), 3000);
};

window.toast = { success: (msg) => showToast(msg, 'success'), error: (msg) => showToast(msg, 'error') };

function App() {
  const [datasetId, setDatasetId] = useState(null);
  const [datasetInfo, setDatasetInfo] = useState(null);
  const [datasetPreview, setDatasetPreview] = useState(null);
  const [changeLogs, setChangeLogs] = useState([]);

  const handleUploadSuccess = (result) => {
    console.log('Upload result:', result);
    const extractedId = result.dataset_id || null;
    console.log('Dataset ID:', extractedId);
    
    setDatasetId(extractedId);
    setDatasetInfo(result.dataset_info);
    setDatasetPreview(result.dataset_preview);
    setChangeLogs([]);
  };

  const handleCommandResult = (result) => {
    if (result.dataset_preview) setDatasetPreview(result.dataset_preview);
    if (result.change_log) setChangeLogs(prev => [...prev, result.change_log]);
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="header-title">
            <span className="header-icon">🗄️</span>
            <h1>AI Dataset Assistant</h1>
          </div>
          <p>Transform your data with natural language commands powered by Gemini AI</p>
        </div>
      </header>

      <main className="main">
        <FileUpload onUploadSuccess={handleUploadSuccess} />
        
        {datasetId && (
          <div className="workspace">
            <div className="chat-section">
              <div className="section-header">
                <span>💬</span>
                <h3>AI Chat</h3>
              </div>
              <ChatInterface 
                datasetId={datasetId} 
                onCommandResult={handleCommandResult}
                columns={datasetInfo?.columns}
              />
            </div>
            
            <div className="insights-section">
              <div className="section-header">
                <span>📊</span>
                <h3>Quick Commands</h3>
              </div>
              <div className="command-suggestions">
                <div className="command-card" onClick={() => document.querySelector('.chat-input').value = 'Remove all duplicate rows'}>
                  Remove duplicates
                </div>
                <div className="command-card" onClick={() => document.querySelector('.chat-input').value = 'Fill missing values with mean'}>
                  Fill missing values
                </div>
                <div className="command-card" onClick={() => document.querySelector('.chat-input').value = 'Replace negative values with zero'}>
                  Fix negative values
                </div>
                <div className="command-card" onClick={() => document.querySelector('.chat-input').value = 'Standardize text to lowercase'}>
                  Standardize text
                </div>
              </div>
            </div>
          </div>
        )}

        <DataQuality datasetId={datasetId} />
        
        <DatasetPreview 
          datasetInfo={datasetInfo}
          datasetPreview={datasetPreview}
          changeLogs={changeLogs}
          datasetId={datasetId}
        />
      </main>
    </div>
  );
}

export default App;