import { nodeApi } from './api'

export const employeeService = {
  // Create employee
  create: (data) => nodeApi.post('/api/employees', data),
  
  // Get all employees
  getAll: (params) => nodeApi.get('/api/employees', { params }),
  
  // Get employee by ID
  getById: (id) => nodeApi.get(`/api/employees/${id}`),
  
  // Update employee
  update: (id, data) => nodeApi.put(`/api/employees/${id}`, data),
  
  // Delete employee
  delete: (id) => nodeApi.delete(`/api/employees/${id}`),
  
  // Toggle employee status
  toggleStatus: (id, status) => {
    const payload = typeof status === 'object' && status !== null ? status : { status };
    return nodeApi.patch(`/api/employees/${id}/status`, payload);
  },
  
  // Add skill
  addSkill: (id, skill) => nodeApi.post(`/api/employees/${id}/skills`, { skill }),
  
  // Remove skill
  removeSkill: (id, skillId) => nodeApi.delete(`/api/employees/${id}/skills`, { data: { skillId } }),
  
  // Add certification
  addCertification: (id, certification) => nodeApi.post(`/api/employees/${id}/certifications`, { certification }),
  
  // Update document
  updateDocument: (id, documentType, documentData) => nodeApi.patch(`/api/employees/${id}/documents`, { documentType, documentData }),
  
  // Add performance review
  addPerformanceReview: (id, review) => nodeApi.post(`/api/employees/${id}/performance-reviews`, { review }),
  
  // Update team assignment
  updateTeam: (id, teamId) => nodeApi.patch(`/api/employees/${id}/team`, { teamId }),
  
  // Update designation
  updateDesignation: (id, designationId) => nodeApi.patch(`/api/employees/${id}/designation`, { designationId })
}
