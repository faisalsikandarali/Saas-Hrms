import React, { useState } from 'react';
import { documentService } from '../services/documentService';
import './DocumentUpload.css';

const DocumentUpload = ({ 
  organization, 
  employee, 
  module, 
  referenceId, 
  documentType, 
  onUploadComplete,
  allowedTypes = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.jpg', '.jpeg', '.png'],
  maxSize = 10 // MB
}) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [expiresAt, setExpiresAt] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Validate file size
      if (selectedFile.size > maxSize * 1024 * 1024) {
        setError(`File size must be less than ${maxSize}MB`);
        setFile(null);
        return;
      }

      // Validate file type
      const fileExtension = '.' + selectedFile.name.split('.').pop().toLowerCase();
      if (!allowedTypes.includes(fileExtension)) {
        setError(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`);
        setFile(null);
        return;
      }

      setFile(selectedFile);
      setError(null);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    
    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    setUploading(true);
    setError(null);
    setProgress(0);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('organization', organization);
      formData.append('module', module);
      
      if (employee) formData.append('employee', employee);
      if (referenceId) formData.append('referenceId', referenceId);
      if (documentType) formData.append('documentType', documentType);
      if (description) formData.append('description', description);
      if (tags) formData.append('tags', tags);
      formData.append('isPublic', isPublic);
      if (expiresAt) formData.append('expiresAt', expiresAt);

      const response = await documentService.uploadDocument(formData);
      
      setProgress(100);
      
      if (onUploadComplete) {
        onUploadComplete(response.data.document);
      }

      // Reset form
      setFile(null);
      setDescription('');
      setTags('');
      setIsPublic(false);
      setExpiresAt('');
      
      setTimeout(() => {
        setUploading(false);
        setProgress(0);
      }, 1000);

    } catch (error) {
      console.error('Upload error:', error);
      setError(error.response?.data?.error || 'Failed to upload document');
      setUploading(false);
      setProgress(0);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getDocumentTypeLabel = (type) => {
    const labels = {
      cnic: 'CNIC',
      contract: 'Contract',
      degree: 'Degree',
      certificate: 'Certificate',
      resume: 'Resume',
      cover_letter: 'Cover Letter',
      leave_document: 'Leave Document',
      payroll_document: 'Payroll Document',
      training_certificate: 'Training Certificate',
      payslip: 'Payslip',
      other: 'Other'
    };
    return labels[type] || type;
  };

  return (
    <div className="document-upload">
      <div className="upload-header">
        <h3>Upload Document</h3>
        {documentType && (
          <span className="document-type-badge">
            {getDocumentTypeLabel(documentType)}
          </span>
        )}
      </div>

      <form onSubmit={handleUpload} className="upload-form">
        <div className="file-drop-zone">
          <input
            type="file"
            id="fileInput"
            onChange={handleFileChange}
            accept={allowedTypes.join(',')}
            style={{ display: 'none' }}
          />
          <label htmlFor="fileInput" className="file-drop-label">
            <div className="upload-icon">📁</div>
            <div className="upload-text">
              {file ? file.name : 'Click or drag file here'}
            </div>
            {file && (
              <div className="file-info">
                <span className="file-size">{formatFileSize(file.size)}</span>
              </div>
            )}
            <div className="upload-hint">
              Max size: {maxSize}MB | Allowed: {allowedTypes.join(', ')}
            </div>
          </label>
        </div>

        <div className="upload-options">
          <div className="form-group">
            <label>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Document description (optional)"
              rows="3"
            />
          </div>

          <div className="form-group">
            <label>Tags</label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Comma-separated tags (optional)"
            />
          </div>

          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
              />
              <span>Make document public</span>
            </label>
          </div>

          <div className="form-group">
            <label>Expiration Date (optional)</label>
            <input
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
        </div>

        {error && (
          <div className="upload-error">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}

        {uploading && (
          <div className="upload-progress">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="progress-text">
              {progress < 100 ? 'Uploading...' : 'Complete!'}
            </div>
          </div>
        )}

        <button 
          type="submit" 
          className="upload-btn"
          disabled={!file || uploading}
        >
          {uploading ? 'Uploading...' : 'Upload Document'}
        </button>
      </form>
    </div>
  );
};

export default DocumentUpload;