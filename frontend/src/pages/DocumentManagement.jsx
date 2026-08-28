import React, { useState, useEffect } from 'react';
import { documentService } from '../services/documentService';
import DocumentUpload from '../components/DocumentUpload';
import './DocumentManagement.css';

const DocumentManagement = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [statistics, setStatistics] = useState(null);

  useEffect(() => {
    fetchDocuments();
    fetchStatistics();
  }, []);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const response = await documentService.getDocuments({
        organization: 'current_org_id' // This should come from auth context
      });
      setDocuments(response.data.documents);
    } catch (error) {
      console.error('Error fetching documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await documentService.getStatistics({
        organization: 'current_org_id'
      });
      setStatistics(response.data.statistics);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  const handleDownload = (document) => {
    const downloadUrl = documentService.downloadDocument(document._id);
    window.open(downloadUrl, '_blank');
  };

  const handleDelete = async (documentId) => {
    if (!window.confirm('Are you sure you want to delete this document?')) {
      return;
    }

    try {
      await documentService.deleteDocument(documentId);
      setDocuments(prev => prev.filter(doc => doc._id !== documentId));
      fetchStatistics();
    } catch (error) {
      console.error('Error deleting document:', error);
      alert('Failed to delete document');
    }
  };

  const handleUploadComplete = (newDocument) => {
    setDocuments(prev => [newDocument, ...prev]);
    fetchStatistics();
    setShowUploadModal(false);
  };

  const getDocumentIcon = (documentType) => {
    const icons = {
      cnic: '🆔',
      contract: '📄',
      degree: '🎓',
      certificate: '📜',
      resume: '📄',
      cover_letter: '✉️',
      leave_document: '📅',
      payroll_document: '💰',
      training_certificate: '🏆',
      payslip: '💵',
      other: '📁'
    };
    return icons[documentType] || '📄';
  };

  const getModuleColor = (module) => {
    const colors = {
      employee: '#4a90e2',
      recruitment: '#27ae60',
      training: '#e67e22',
      payroll: '#9b59b6',
      leave: '#f39c12',
      general: '#7f8c8d'
    };
    return colors[module] || '#7f8c8d';
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesFilter = filter === 'all' || doc.module === filter;
    const matchesSearch = searchTerm === '' || 
      doc.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.originalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doc.description && doc.description.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="document-management">
      <div className="page-header">
        <div className="header-left">
          <h1>Document Management</h1>
          <p>Centralized document repository for all HRMS modules</p>
        </div>
        <button 
          className="btn-primary"
          onClick={() => setShowUploadModal(true)}
        >
          <span className="btn-icon">+</span>
          Upload Document
        </button>
      </div>

      {statistics && (
        <div className="statistics-grid">
          <div className="stat-card">
            <div className="stat-icon">📄</div>
            <div className="stat-info">
              <div className="stat-value">{statistics.totalDocuments}</div>
              <div className="stat-label">Total Documents</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💾</div>
            <div className="stat-info">
              <div className="stat-value">{formatFileSize(statistics.totalSize)}</div>
              <div className="stat-label">Total Storage</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⚠️</div>
            <div className="stat-info">
              <div className="stat-value">{statistics.expiringSoon}</div>
              <div className="stat-label">Expiring Soon</div>
            </div>
          </div>
        </div>
      )}

      <div className="documents-toolbar">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search documents..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-tabs">
          <button 
            className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button 
            className={`filter-tab ${filter === 'employee' ? 'active' : ''}`}
            onClick={() => setFilter('employee')}
          >
            Employee
          </button>
          <button 
            className={`filter-tab ${filter === 'recruitment' ? 'active' : ''}`}
            onClick={() => setFilter('recruitment')}
          >
            Recruitment
          </button>
          <button 
            className={`filter-tab ${filter === 'training' ? 'active' : ''}`}
            onClick={() => setFilter('training')}
          >
            Training
          </button>
          <button 
            className={`filter-tab ${filter === 'payroll' ? 'active' : ''}`}
            onClick={() => setFilter('payroll')}
          >
            Payroll
          </button>
          <button 
            className={`filter-tab ${filter === 'leave' ? 'active' : ''}`}
            onClick={() => setFilter('leave')}
          >
            Leave
          </button>
        </div>
      </div>

      <div className="documents-container">
        {loading ? (
          <div className="loading-state">Loading documents...</div>
        ) : filteredDocuments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📁</div>
            <div className="empty-text">No documents found</div>
            <button 
              className="btn-primary"
              onClick={() => setShowUploadModal(true)}
            >
              Upload First Document
            </button>
          </div>
        ) : (
          <div className="documents-grid">
            {filteredDocuments.map(document => (
              <div key={document._id} className="document-card">
                <div className="document-header">
                  <div 
                    className="document-icon"
                    style={{ backgroundColor: `${getModuleColor(document.module)}20` }}
                  >
                    {getDocumentIcon(document.documentType)}
                  </div>
                  <div className="document-badges">
                    <span 
                      className="module-badge"
                      style={{ backgroundColor: getModuleColor(document.module) }}
                    >
                      {document.module}
                    </span>
                    {document.isPublic && (
                      <span className="public-badge">Public</span>
                    )}
                  </div>
                </div>

                <div className="document-body">
                  <h4 className="document-name">{document.originalName}</h4>
                  {document.description && (
                    <p className="document-description">{document.description}</p>
                  )}
                  
                  <div className="document-meta">
                    <span className="meta-item">
                      <span className="meta-icon">📊</span>
                      {formatFileSize(document.fileSize)}
                    </span>
                    <span className="meta-item">
                      <span className="meta-icon">📅</span>
                      {formatDate(document.createdAt)}
                    </span>
                    <span className="meta-item">
                      <span className="meta-icon">👤</span>
                      {document.uploadedBy?.name || 'Unknown'}
                    </span>
                  </div>

                  {document.tags && document.tags.length > 0 && (
                    <div className="document-tags">
                      {document.tags.map((tag, index) => (
                        <span key={index} className="tag">{tag}</span>
                      ))}
                    </div>
                  )}

                  {document.expiresAt && (
                    <div className="document-expiry">
                      <span className="expiry-icon">⏰</span>
                      Expires: {formatDate(document.expiresAt)}
                    </div>
                  )}
                </div>

                <div className="document-actions">
                  <button 
                    className="action-btn download-btn"
                    onClick={() => handleDownload(document)}
                  >
                    <span className="btn-icon">⬇️</span>
                    Download
                  </button>
                  <button 
                    className="action-btn delete-btn"
                    onClick={() => handleDelete(document._id)}
                  >
                    <span className="btn-icon">🗑️</span>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showUploadModal && (
        <div className="modal-overlay" onClick={() => setShowUploadModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Upload Document</h3>
              <button 
                className="close-btn"
                onClick={() => setShowUploadModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <DocumentUpload
                organization="current_org_id"
                module="general"
                onUploadComplete={handleUploadComplete}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentManagement;