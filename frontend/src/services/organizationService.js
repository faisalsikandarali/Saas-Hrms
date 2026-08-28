import { nodeApi } from './api'

export const organizationService = {
  // Create organization
  create: (data) => nodeApi.post('/api/organizations', data),
  
  // Get all organizations
  getAll: (params) => nodeApi.get('/api/organizations', { params }),
  
  // Get organization by ID
  getById: (id) => nodeApi.get(`/api/organizations/${id}`),
  
  // Update organization
  update: (id, data) => nodeApi.put(`/api/organizations/${id}`, data),
  
  // Delete organization
  delete: (id) => nodeApi.delete(`/api/organizations/${id}`),
  
  // Toggle organization status
  toggleStatus: (id) => nodeApi.patch(`/api/organizations/${id}/status`)
}
