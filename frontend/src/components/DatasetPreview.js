import React, { useState } from 'react';
import { exportDataset, compareDataset } from '../services/api';
import CompareModal from './CompareModal';

const DatasetPreview = ({ datasetInfo, datasetPreview, changeLogs, datasetId }) => {
  const [showCompare, setShowCompare] = useState(false);
  const [compareData, setCompareData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    console.log('Export clicked, dataset ID:', datasetId);
    if (!datasetId) {
      window.toast?.error('No dataset available for export');
      return;
    }
    
    try {
      const blob = await exportDataset(datasetId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'cleaned_dataset.csv';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      window.toast?.success('Dataset exported successfully!');
    } catch (err) {
      console.error('Export error:', err);
      window.toast?.error('Export failed: ' + (err.response?.data?.detail || err.message));
    }
  };

  const handleCompare = async () => {
    if (!datasetId) return;
    
    setLoading(true);
    try {
      const data = await compareDataset(datasetId);
      setCompareData(data);
      setShowCompare(true);
    } catch (err) {
      window.toast?.error('Failed to load comparison data');
    } finally {
      setLoading(false);
    }
  };

  if (!datasetInfo) return null;

  const totalMissing = Object.values(datasetInfo.missing_values).reduce((sum, count) => sum + count, 0);

  return (
    <div className="dataset-preview">
      <div className="preview-header">
        <div className="header-title">
          <span>🗄️</span>
          <h3>Dataset Overview</h3>
        </div>
        <div className="header-actions">
          <button 
            onClick={handleCompare} 
            className="compare-btn"
            disabled={loading || !changeLogs || changeLogs.length === 0}
          >
            <span>📊</span>
            {loading ? 'Loading...' : 'Compare'}
          </button>
          <button 
            onClick={handleExport} 
            className="export-btn"
            disabled={!datasetId}
          >
            <span>⬇️</span>
            Export CSV
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <span>🗄️</span>
          </div>
          <div className="stat-content">
            <h4>Dataset Size</h4>
            <p className="stat-value">{datasetInfo.shape[0].toLocaleString()} rows × {datasetInfo.shape[1]} columns</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon missing">
            <span>⚠️</span>
          </div>
          <div className="stat-content">
            <h4>Missing Values</h4>
            <p className="stat-value">{totalMissing.toLocaleString()} total</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon changes">
            <span>📈</span>
          </div>
          <div className="stat-content">
            <h4>Changes Made</h4>
            <p className="stat-value">{changeLogs?.length || 0} operations</p>
          </div>
        </div>
      </div>

      {datasetPreview && datasetPreview.length > 0 && (
        <div className="preview-section">
          <div className="section-title">
            <span>👁️</span>
            <h4>Data Preview</h4>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  {Object.keys(datasetPreview[0]).map(col => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {datasetPreview.map((row, index) => (
                  <tr key={index}>
                    {Object.values(row).map((value, colIndex) => (
                      <td key={colIndex}>
                        {value === null || value === '' ? 
                          <span className="null-value">null</span> : 
                          String(value)
                        }
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {changeLogs && changeLogs.length > 0 && (
        <div className="preview-section">
          <div className="section-title">
            <span>📈</span>
            <h4>Change History</h4>
          </div>
          <div className="change-logs">
            {changeLogs.map((log, index) => (
              <div key={index} className="change-log-item">
                <div className="log-header">
                  <span className="log-operation">{log.operation}</span>
                  <span className="log-time">{new Date(log.timestamp).toLocaleString()}</span>
                </div>
                <p className="log-details">{log.details}</p>
                <div className="log-stats">
                  <span>Affected rows: {log.affected_rows}</span>
                  <span>Columns: {log.affected_columns.join(', ')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <CompareModal 
        isOpen={showCompare}
        onClose={() => setShowCompare(false)}
        compareData={compareData}
      />
      
      <style>{`
        .dataset-preview {
          margin-top: 2rem;
        }
        
        .preview-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }
        
        .header-actions {
          display: flex;
          gap: 1rem;
        }
        
        .header-title {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        
        .header-title h3 {
          margin: 0;
          color: #2d3748;
          font-size: 1.5rem;
        }
        
        .export-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s;
        }
        
        .export-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(72, 187, 120, 0.4);
        }
        
        .compare-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s;
        }
        
        .compare-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }
        
        .compare-btn:disabled {
          background: #cbd5e0;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }
        
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }
        
        .stat-card {
          background: white;
          padding: 1.5rem;
          border-radius: 12px;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        
        .stat-icon {
          padding: 0.75rem;
          border-radius: 8px;
          background: #667eea;
          color: white;
        }
        
        .stat-icon.missing {
          background: #f56565;
        }
        
        .stat-icon.changes {
          background: #38a169;
        }
        
        .stat-content h4 {
          margin: 0 0 0.25rem 0;
          color: #4a5568;
          font-size: 0.875rem;
          font-weight: 500;
        }
        
        .stat-value {
          margin: 0;
          color: #2d3748;
          font-size: 1.25rem;
          font-weight: 700;
        }
        
        .preview-section {
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
          margin-bottom: 2rem;
          overflow: hidden;
        }
        
        .section-title {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 1.5rem;
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
        }
        
        .section-title h4 {
          margin: 0;
          color: #2d3748;
          font-size: 1.1rem;
        }
        
        .table-container {
          overflow-x: auto;
        }
        
        .data-table {
          width: 100%;
          border-collapse: collapse;
        }
        
        .data-table th {
          background: #f8fafc;
          padding: 1rem;
          text-align: left;
          font-weight: 600;
          color: #4a5568;
          border-bottom: 2px solid #e2e8f0;
        }
        
        .data-table td {
          padding: 0.75rem 1rem;
          border-bottom: 1px solid #e2e8f0;
        }
        
        .data-table tr:hover {
          background: #f8fafc;
        }
        
        .null-value {
          color: #a0aec0;
          font-style: italic;
        }
        
        .change-logs {
          padding: 1.5rem;
        }
        
        .change-log-item {
          padding: 1rem;
          background: #f8fafc;
          border-radius: 8px;
          margin-bottom: 1rem;
          border-left: 4px solid #667eea;
        }
        
        .log-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }
        
        .log-operation {
          font-weight: 600;
          color: #2d3748;
        }
        
        .log-time {
          font-size: 0.875rem;
          color: #718096;
        }
        
        .log-details {
          margin: 0 0 0.75rem 0;
          color: #4a5568;
        }
        
        .log-stats {
          display: flex;
          gap: 1rem;
          font-size: 0.875rem;
          color: #718096;
        }
      `}</style>
    </div>
  );
};

export default DatasetPreview;