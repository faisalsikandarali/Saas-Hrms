import { nodeApi } from './api'

export const departmentService = {
  // Create department
  create: (data) => nodeApi.post('/api/departments', data),
  
  // Get all departments
  getAll: (params) => nodeApi.get('/api/departments', { params }),
  
  // Get department by ID
  getById: (id) => nodeApi.get(`/api/departments/${id}`),
  
  // Update department
  update: (id, data) => nodeApi.put(`/api/departments/${id}`, data),
  
  // Delete department
  delete: (id) => nodeApi.delete(`/api/departments/${id}`),
  
  // Toggle department status
  toggleStatus: (id) => nodeApi.patch(`/api/departments/${id}/status`)
}
