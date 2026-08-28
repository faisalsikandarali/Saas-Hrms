import { nodeApi } from './api'

export const documentService = {
  // Upload document
  uploadDocument: (formData) => {
    return nodeApi.post('/api/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },
  
  // Upload new version
  uploadNewVersion: (id, formData) => {
    return nodeApi.post(`/api/documents/${id}/version`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },
  
  // Get documents
  getDocuments: (params) => nodeApi.get('/api/documents', { params }),
  
  // Get document by ID
  getDocumentById: (id) => nodeApi.get(`/api/documents/${id}`),
  
  // Download document
  downloadDocument: (id) => {
    const baseUrl = nodeApi.defaults.baseURL || 'http://localhost:5000'
    return `${baseUrl}/api/documents/${id}/download`
  },
  
  // Update document
  updateDocument: (id, data) => nodeApi.patch(`/api/documents/${id}`, data),
  
  // Delete document
  deleteDocument: (id) => nodeApi.delete(`/api/documents/${id}`),
  
  // Hard delete document (admin only)
  hardDeleteDocument: (id) => nodeApi.delete(`/api/documents/${id}/hard`),
  
  // Get document statistics
  getStatistics: (params) => nodeApi.get('/api/documents/statistics', { params }),
  
  // Cleanup expired documents (admin only)
  cleanupExpired: () => nodeApi.delete('/api/documents/cleanup/expired')
}