import React, { useState } from 'react';
import { pdfService } from '../services/pdfService';
import './ReportViewer.css';

const ReportViewer = ({ reportData, onClose }) => {
  const [viewMode, setViewMode] = useState('card'); // card, table, chart
  
  if (!reportData) return null;

  return (
    <div className="report-viewer-overlay" onClick={onClose}>
      <div className="report-viewer-container" onClick={(e) => e.stopPropagation()}>
        <div className="report-viewer-header">
          <div className="report-title">
            <i className="fas fa-chart-bar"></i>
            <h2>{reportData.title || 'Report Viewer'}</h2>
          </div>
          <div className="viewer-actions">
            <button 
              className={`action-btn ${viewMode === 'card' ? 'active' : ''}`}
              onClick={() => setViewMode('card')}
            >
              <i className="fas fa-th-large"></i>
            </button>
            <button 
              className={`action-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              <i className="fas fa-table"></i>
            </button>
            <button 
              className="action-btn"
              onClick={() => pdfService.generateGeneralReportPDF(reportData)}
            >
              <i className="fas fa-file-pdf"></i>
              Download PDF
            </button>
            <button className="action-btn close-btn" onClick={onClose}>
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>

        <div className="report-viewer-content">
          {/* Summary Section */}
          <div className="report-summary">
            <h3>Summary</h3>
            <div className="summary-grid">
              {reportData.summary && Object.entries(reportData.summary).map(([key, value]) => (
                <div key={key} className="summary-item">
                  <div className="summary-label">
                    {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}
                  </div>
                  <div className="summary-value">{value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Data Section */}
          {reportData.data && reportData.data.length > 0 && (
            <div className="report-data">
              <h3>Detailed Data</h3>
              {viewMode === 'card' ? (
                <div className="card-view">
                  {reportData.data.map((item, index) => (
                    <div key={index} className="data-card">
                      {Object.entries(item).map(([key, value]) => (
                        <div key={key} className="data-row">
                          <span className="data-label">
                            {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}
                          </span>
                          <span className="data-value">{value}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="table-view">
                  <table>
                    <thead>
                      <tr>
                        {Object.keys(reportData.data[0]).map(key => (
                          <th key={key}>
                            {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.data.map((item, index) => (
                        <tr key={index}>
                          {Object.values(item).map((value, cellIndex) => (
                            <td key={cellIndex}>{value}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Metadata */}
          <div className="report-metadata">
            <div className="metadata-item">
              <i className="fas fa-calendar"></i>
              <span>Generated: {new Date().toLocaleDateString()}</span>
            </div>
            <div className="metadata-item">
              <i className="fas fa-user"></i>
              <span>By: {reportData.generatedBy || 'HRMS System'}</span>
            </div>
            <div className="metadata-item">
              <i className="fas fa-database"></i>
              <span>Total Records: {reportData.data?.length || 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportViewer;