import { nodeApi } from './api'

export const branchService = {
  // Create branch
  create: (data) => nodeApi.post('/api/branches', data),
  
  // Get all branches
  getAll: (params) => nodeApi.get('/api/branches', { params }),
  
  // Get branch by ID
  getById: (id) => nodeApi.get(`/api/branches/${id}`),
  
  // Update branch
  update: (id, data) => nodeApi.put(`/api/branches/${id}`, data),
  
  // Delete branch
  delete: (id) => nodeApi.delete(`/api/branches/${id}`),
  
  // Toggle branch status
  toggleStatus: (id) => nodeApi.patch(`/api/branches/${id}/status`)
}
