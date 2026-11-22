import { nodeApi } from './api'

export const leaveService = {
  // Leave Type Routes
  createLeaveType: (data) => nodeApi.post('/api/leave/types', data),
  getAllLeaveTypes: () => nodeApi.get('/api/leave/types'),
  updateLeaveType: (id, data) => nodeApi.put(`/api/leave/types/${id}`, data),
  deleteLeaveType: (id) => nodeApi.delete(`/api/leave/types/${id}`),
  
  // Leave Balance Routes
  initializeLeaveBalance: (data) => nodeApi.post('/api/leave/balance/initialize', data),
  getLeaveBalance: (params) => nodeApi.get('/api/leave/balance', { params }),
  updateLeaveBalance: (id, data) => nodeApi.put(`/api/leave/balance/${id}`, data),
  
  // Leave Request Routes
  createLeaveRequest: (data) => nodeApi.post('/api/leave', data),
  getLeaveRequests: (params) => nodeApi.get('/api/leave', { params }),
  getLeaveById: (id) => nodeApi.get(`/api/leave/${id}`),
  handleLeaveApproval: (id, data) => nodeApi.patch(`/api/leave/${id}/approve`, data),
  cancelLeave: (id, data) => nodeApi.post(`/api/leave/${id}/cancel`, data || {}),
  deleteLeave: (id) => nodeApi.delete(`/api/leave/${id}`)
}
