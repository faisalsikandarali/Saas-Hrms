import { nodeApi } from './api'

export const auditLogService = {
  // Create audit log
  create: (data) => nodeApi.post('/api/audit-logs', data),
  
  // Get all audit logs with filters
  getAll: (params) => nodeApi.get('/api/audit-logs', { params }),
  
  // Get audit log by ID
  getById: (id) => nodeApi.get(`/api/audit-logs/${id}`),
  
  // Get audit logs by entity
  getByEntity: (entityType, entityId, params) => nodeApi.get(`/api/audit-logs/entity/${entityType}/${entityId}`, { params }),
  
  // Get audit statistics
  getStatistics: (params) => nodeApi.get('/api/audit-logs/statistics', { params }),
  
  // Delete audit logs (cleanup)
  delete: (params) => nodeApi.delete('/api/audit-logs', { params })
}
