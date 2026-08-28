import { nodeApi } from './api'

export const designationService = {
  // Create designation
  create: (data) => nodeApi.post('/api/designations', data),
  
  // Get all designations
  getAll: (params) => nodeApi.get('/api/designations', { params }),
  
  // Get designation by ID
  getById: (id) => nodeApi.get(`/api/designations/${id}`),
  
  // Update designation
  update: (id, data) => nodeApi.put(`/api/designations/${id}`, data),
  
  // Delete designation
  delete: (id) => nodeApi.delete(`/api/designations/${id}`),
  
  // Toggle designation status
  toggleStatus: (id) => nodeApi.patch(`/api/designations/${id}/status`)
}
