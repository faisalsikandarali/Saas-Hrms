import { nodeApi } from './api'

export const attendanceService = {
  // Check in
  checkIn: (data) => nodeApi.post('/api/attendance/check-in', data),
  
  // Check out
  checkOut: (data) => nodeApi.post('/api/attendance/check-out', data),
  
  // Get all attendance records
  getAll: (params) => nodeApi.get('/api/attendance', { params }),

  // Get live today attendance status (used in dashboards & mobile)
  getTodayStatus: () => nodeApi.get('/api/attendance/today'),

  // Get summary metrics for cards
  getSummary: (params) => nodeApi.get('/api/attendance/summary', { params }),

  // Export records as CSV download
  exportCSV: (params) => nodeApi.get('/api/attendance/export', { params, responseType: 'blob' }),

  // Delete attendance record
  delete: (id) => nodeApi.delete(`/api/attendance/${id}`),
  
  // Get attendance by ID
  getById: (id) => nodeApi.get(`/api/attendance/${id}`),
  
  // Request correction
  requestCorrection: (id, data) => nodeApi.post(`/api/attendance/${id}/corrections`, data),
  
  // Handle correction
  handleCorrection: (id, data) => nodeApi.patch(`/api/attendance/${id}/corrections`, data),
  
  // Add break
  addBreak: (id, data) => nodeApi.post(`/api/attendance/${id}/breaks`, data),
  
  // End break
  endBreak: (id, data) => nodeApi.patch(`/api/attendance/${id}/breaks`, data),
  
  // Get daily report
  getDailyReport: (params) => nodeApi.get('/api/attendance/reports/daily', { params }),
  
  // Get monthly report
  getMonthlyReport: (params) => nodeApi.get('/api/attendance/reports/monthly', { params })
}
