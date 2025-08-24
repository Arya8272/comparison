import React from 'react';

const CompareModal = ({ isOpen, onClose, compareData }) => {
  if (!isOpen || !compareData) return null;

  const { original, current, has_changes } = compareData;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📊 Dataset Comparison</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        
        {!has_changes ? (
          <div className="no-changes">
            <p>🔍 No changes have been made to the dataset yet.</p>
            <p>Try some data cleaning commands to see the comparison!</p>
          </div>
        ) : (
          <div className="comparison-content">
            <div className="stats-comparison">
              <div className="stat-item">
                <h4>📈 Dataset Size</h4>
                <div className="stat-values">
                  <span className="original">Before: {original.info.shape[0]} rows</span>
                  <span className="arrow">→</span>
                  <span className="current">After: {current.info.shape[0]} rows</span>
                </div>
              </div>
              
              <div className="stat-item">
                <h4>⚠️ Missing Values</h4>
                <div className="stat-values">
                  <span className="original">
                    Before: {Object.values(original.info.missing_values).reduce((a, b) => a + b, 0)}
                  </span>
                  <span className="arrow">→</span>
                  <span className="current">
                    After: {Object.values(current.info.missing_values).reduce((a, b) => a + b, 0)}
                  </span>
                </div>
              </div>
            </div>

            <div className="data-comparison">
              <div className="comparison-section">
                <h3>📋 Original Data</h3>
                <div className="table-container">
                  <table className="comparison-table">
                    <thead>
                      <tr>
                        {original.info.columns.map(col => (
                          <th key={col}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {original.preview.map((row, index) => (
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

              <div className="comparison-section">
                <h3>✨ Cleaned Data</h3>
                <div className="table-container">
                  <table className="comparison-table">
                    <thead>
                      <tr>
                        {current.info.columns.map(col => (
                          <th key={col}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {current.preview.map((row, index) => (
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
            </div>
          </div>
        )}
      </div>
      
      <style>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 20px;
        }
        
        .modal-content {
          background: white;
          border-radius: 16px;
          max-width: 95vw;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
        }
        
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 2rem;
          border-bottom: 1px solid #e2e8f0;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border-radius: 16px 16px 0 0;
        }
        
        .modal-header h2 {
          margin: 0;
          font-size: 1.5rem;
        }
        
        .close-btn {
          background: rgba(255, 255, 255, 0.2);
          border: none;
          color: white;
          font-size: 1.5rem;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .close-btn:hover {
          background: rgba(255, 255, 255, 0.3);
        }
        
        .no-changes {
          padding: 3rem;
          text-align: center;
          color: #718096;
        }
        
        .no-changes p {
          margin: 0.5rem 0;
          font-size: 1.1rem;
        }
        
        .comparison-content {
          padding: 2rem;
        }
        
        .stats-comparison {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          margin-bottom: 2rem;
        }
        
        .stat-item {
          background: #f8fafc;
          padding: 1.5rem;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
        }
        
        .stat-item h4 {
          margin: 0 0 1rem 0;
          color: #2d3748;
          font-size: 1rem;
        }
        
        .stat-values {
          display: flex;
          align-items: center;
          gap: 1rem;
          font-weight: 600;
        }
        
        .original {
          color: #e53e3e;
        }
        
        .current {
          color: #38a169;
        }
        
        .arrow {
          color: #667eea;
          font-size: 1.2rem;
        }
        
        .data-comparison {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
        }
        
        .comparison-section h3 {
          margin: 0 0 1rem 0;
          color: #2d3748;
          font-size: 1.2rem;
        }
        
        .table-container {
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          overflow: hidden;
          max-height: 400px;
          overflow-y: auto;
        }
        
        .comparison-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.875rem;
        }
        
        .comparison-table th {
          background: #f8fafc;
          padding: 0.75rem;
          text-align: left;
          font-weight: 600;
          color: #4a5568;
          border-bottom: 2px solid #e2e8f0;
          position: sticky;
          top: 0;
        }
        
        .comparison-table td {
          padding: 0.5rem 0.75rem;
          border-bottom: 1px solid #e2e8f0;
        }
        
        .comparison-table tr:hover {
          background: #f8fafc;
        }
        
        .null-value {
          color: #a0aec0;
          font-style: italic;
        }
        
        @media (max-width: 768px) {
          .stats-comparison,
          .data-comparison {
            grid-template-columns: 1fr;
          }
          
          .modal-content {
            margin: 10px;
            max-width: calc(100vw - 20px);
          }
        }
      `}</style>
    </div>
  );
};

export default CompareModal;