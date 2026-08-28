import { nodeApi } from './api'

export const shiftService = {
  // Create shift
  create: (data) => nodeApi.post('/api/shifts', data),
  
  // Get all shifts
  getAll: (params) => nodeApi.get('/api/shifts', { params }),
  
  // Get shift by ID
  getById: (id) => nodeApi.get(`/api/shifts/${id}`),
  
  // Update shift
  update: (id, data) => nodeApi.put(`/api/shifts/${id}`, data),
  
  // Delete shift
  delete: (id) => nodeApi.delete(`/api/shifts/${id}`),
  
  // Toggle shift status
  toggleStatus: (id) => nodeApi.patch(`/api/shifts/${id}/status`),
  
  // Assign employee
  assignEmployee: (shiftId, employeeId) => nodeApi.post(`/api/shifts/${shiftId}/employees`, { employeeId }),
  
  // Remove employee
  removeEmployee: (shiftId, employeeId) => nodeApi.delete(`/api/shifts/${shiftId}/employees`, { data: { employeeId } }),
  
  // Assign team
  assignTeam: (shiftId, teamId) => nodeApi.post(`/api/shifts/${shiftId}/teams`, { teamId }),
  
  // Remove team
  removeTeam: (shiftId, teamId) => nodeApi.delete(`/api/shifts/${shiftId}/teams`, { data: { teamId } }),
  
  // Update overtime rules
  updateOvertimeRules: (shiftId, rules) => nodeApi.patch(`/api/shifts/${shiftId}/overtime-rules`, rules),
  
  // Update attendance rules
  updateAttendanceRules: (shiftId, rules) => nodeApi.patch(`/api/shifts/${shiftId}/attendance-rules`, rules)
}
