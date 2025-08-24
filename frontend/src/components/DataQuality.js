import React, { useState, useEffect } from 'react';
import { getDataQuality } from '../services/api';

const DataQuality = ({ datasetId }) => {
  const [qualityData, setQualityData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (datasetId) {
      loadQualityData();
    }
  }, [datasetId]);

  const loadQualityData = async () => {
    setLoading(true);
    try {
      const data = await getDataQuality(datasetId);
      setQualityData(data);
    } catch (err) {
      console.error('Failed to load quality data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return '#e53e3e';
      case 'medium': return '#dd6b20';
      case 'low': return '#38a169';
      default: return '#718096';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'high': return '🔴';
      case 'medium': return '🟡';
      case 'low': return '🟢';
      default: return '⚪';
    }
  };

  if (loading) return <div className="loading">🔍 Analyzing data quality...</div>;
  if (!qualityData) return null;

  return (
    <div className="quality-analysis">
      <div className="quality-header">
        <h3>🔍 Data Quality Analysis</h3>
        <div className="quality-score">
          <span className="score-label">Issues Found:</span>
          <span className="score-value">{qualityData.total_issues}</span>
        </div>
      </div>

      {qualityData.total_issues === 0 ? (
        <div className="no-issues">
          <p>✅ Great! No data quality issues detected.</p>
          <p>Your dataset appears to be clean and ready for analysis.</p>
        </div>
      ) : (
        <>
          <div className="quality-summary">
            <div className="summary-grid">
              {qualityData.summary.missing_values > 0 && (
                <div className="summary-item">
                  <span className="summary-icon">❌</span>
                  <span className="summary-text">{qualityData.summary.missing_values} Missing Values</span>
                </div>
              )}
              {qualityData.summary.duplicates > 0 && (
                <div className="summary-item">
                  <span className="summary-icon">👥</span>
                  <span className="summary-text">{qualityData.summary.duplicates} Duplicates</span>
                </div>
              )}
              {qualityData.summary.negative_values > 0 && (
                <div className="summary-item">
                  <span className="summary-icon">➖</span>
                  <span className="summary-text">{qualityData.summary.negative_values} Negative Values</span>
                </div>
              )}
              {qualityData.summary.invalid_dates > 0 && (
                <div className="summary-item">
                  <span className="summary-icon">📅</span>
                  <span className="summary-text">{qualityData.summary.invalid_dates} Invalid Dates</span>
                </div>
              )}
              {qualityData.summary.outliers > 0 && (
                <div className="summary-item">
                  <span className="summary-icon">📊</span>
                  <span className="summary-text">{qualityData.summary.outliers} Outliers</span>
                </div>
              )}
            </div>
          </div>

          <div className="issues-list">
            <h4>🛠️ Detailed Issues & Suggestions</h4>
            {qualityData.issues.map((issue, index) => (
              <div key={index} className="issue-card">
                <div className="issue-header">
                  <span className="severity-badge" style={{ color: getSeverityColor(issue.severity) }}>
                    {getSeverityIcon(issue.severity)} {issue.severity.toUpperCase()}
                  </span>
                  <span className="issue-type">{issue.type.replace('_', ' ').toUpperCase()}</span>
                </div>
                <div className="issue-details">
                  <p className="issue-description">{issue.description}</p>
                  <p className="issue-column">Column: <strong>{issue.column}</strong></p>
                  <div className="issue-suggestion">
                    <span className="suggestion-label">💡 Suggestion:</span>
                    <span className="suggestion-text">{issue.suggestion}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <style>{`
        .quality-analysis {
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
          margin: 2rem 0;
        }

        .quality-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border-radius: 12px 12px 0 0;
        }

        .quality-header h3 {
          margin: 0;
          font-size: 1.2rem;
        }

        .quality-score {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .score-value {
          background: rgba(255, 255, 255, 0.2);
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-weight: bold;
        }

        .loading {
          padding: 2rem;
          text-align: center;
          color: #718096;
          font-size: 1.1rem;
        }

        .no-issues {
          padding: 2rem;
          text-align: center;
          color: #38a169;
        }

        .no-issues p {
          margin: 0.5rem 0;
          font-size: 1.1rem;
        }

        .quality-summary {
          padding: 1.5rem;
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
        }

        .summary-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
        }

        .summary-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem;
          background: white;
          border-radius: 8px;
          border-left: 4px solid #e53e3e;
        }

        .summary-icon {
          font-size: 1.2rem;
        }

        .summary-text {
          font-weight: 500;
          color: #2d3748;
        }

        .issues-list {
          padding: 1.5rem;
        }

        .issues-list h4 {
          margin: 0 0 1rem 0;
          color: #2d3748;
        }

        .issue-card {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          margin-bottom: 1rem;
          overflow: hidden;
        }

        .issue-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem;
          background: white;
          border-bottom: 1px solid #e2e8f0;
        }

        .severity-badge {
          font-weight: bold;
          font-size: 0.875rem;
        }

        .issue-type {
          font-size: 0.875rem;
          color: #718096;
          font-weight: 500;
        }

        .issue-details {
          padding: 1rem;
        }

        .issue-description {
          margin: 0 0 0.5rem 0;
          color: #2d3748;
          font-weight: 500;
        }

        .issue-column {
          margin: 0 0 1rem 0;
          color: #4a5568;
          font-size: 0.875rem;
        }

        .issue-suggestion {
          display: flex;
          gap: 0.5rem;
          padding: 0.75rem;
          background: #e6fffa;
          border-radius: 6px;
          border-left: 3px solid #38a169;
        }

        .suggestion-label {
          font-weight: 600;
          color: #2d3748;
          flex-shrink: 0;
        }

        .suggestion-text {
          color: #2d3748;
        }

        @media (max-width: 768px) {
          .quality-header {
            flex-direction: column;
            gap: 1rem;
            text-align: center;
          }

          .summary-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default DataQuality;