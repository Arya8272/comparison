import React, { useState } from 'react';
import { uploadDataset } from '../services/api';

const FileUpload = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFileChange = (selectedFile) => {
    if (selectedFile && (selectedFile.name.endsWith('.csv') || 
        selectedFile.name.endsWith('.xlsx') || selectedFile.name.endsWith('.xls'))) {
      setFile(selectedFile);
      window.toast?.success('File selected successfully!');
    } else {
      window.toast?.error('Please select a CSV or Excel file');
      setFile(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) handleFileChange(droppedFile);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    
    try {
      const result = await uploadDataset(file);
      window.toast?.success('Dataset uploaded and analyzed successfully!');
      onUploadSuccess(result);
    } catch (err) {
      window.toast?.error(err.response?.data?.detail || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-area">
      <div 
        className={`drop-zone ${dragOver ? 'drag-over' : ''}`}
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
      >
        <div className="upload-content">
          <div className="upload-icon">📁</div>
          <h3>Upload Your Dataset</h3>
          <p>Drag and drop your CSV or Excel file here, or click to browse</p>
          
          <input
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={(e) => handleFileChange(e.target.files[0])}
            className="file-input"
            id="file-upload"
          />
          <label htmlFor="file-upload" className="file-label">
            Choose File
          </label>
          
          {file && (
            <div className="file-info">
              <span>📄</span>
              <span>{file.name}</span>
              <span className="success-icon">✓</span>
            </div>
          )}
          
          {file && (
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="btn-primary upload-btn"
            >
              {uploading ? 'Analyzing...' : 'Upload & Analyze'}
            </button>
          )}
        </div>
      </div>
      
      <style>{`
        .drop-zone {
          border: 2px dashed #cbd5e0;
          border-radius: 12px;
          padding: 3rem;
          text-align: center;
          transition: all 0.3s;
          background: #f8fafc;
        }
        
        .drop-zone.drag-over {
          border-color: #667eea;
          background: #edf2f7;
        }
        
        .upload-icon {
          font-size: 48px;
          margin-bottom: 1rem;
        }
        
        .upload-content h3 {
          margin: 0 0 0.5rem 0;
          color: #2d3748;
        }
        
        .upload-content p {
          color: #718096;
          margin-bottom: 2rem;
        }
        
        .file-input {
          display: none;
        }
        
        .file-label {
          display: inline-block;
          padding: 0.75rem 1.5rem;
          background: white;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;
          font-weight: 500;
        }
        
        .file-label:hover {
          border-color: #667eea;
          color: #667eea;
        }
        
        .file-info {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin: 1rem 0;
          padding: 0.75rem;
          background: #f0fff4;
          border: 1px solid #9ae6b4;
          border-radius: 8px;
          color: #22543d;
        }
        
        .success-icon {
          color: #38a169;
        }
        
        .upload-btn {
          margin-top: 1rem;
        }
      `}</style>
    </div>
  );
};

export default FileUpload;