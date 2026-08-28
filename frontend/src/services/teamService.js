import { nodeApi } from './api'

export const teamService = {
  // Create team
  create: (data) => nodeApi.post('/api/teams', data),
  
  // Get all teams
  getAll: (params) => nodeApi.get('/api/teams', { params }),
  
  // Get team by ID
  getById: (id) => nodeApi.get(`/api/teams/${id}`),
  
  // Update team
  update: (id, data) => nodeApi.put(`/api/teams/${id}`, data),
  
  // Delete team
  delete: (id) => nodeApi.delete(`/api/teams/${id}`),
  
  // Toggle team status
  toggleStatus: (id) => nodeApi.patch(`/api/teams/${id}/status`),
  
  // Add team member
  addMember: (teamId, employeeId) => nodeApi.post(`/api/teams/${teamId}/members`, { employeeId }),
  
  // Remove team member
  removeMember: (teamId, employeeId) => nodeApi.delete(`/api/teams/${teamId}/members`, { data: { employeeId } }),
  
  // Update team leader
  updateLeader: (teamId, employeeId) => nodeApi.patch(`/api/teams/${teamId}/leader`, { employeeId })
}
