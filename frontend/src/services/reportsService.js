import { nodeApi } from './api'

export const reportsService = {
  // Report Generation Routes
  generateEmployeeReport: (data) => nodeApi.post('/api/reports/reports/employee', data),
  generateAttendanceReport: (data) => nodeApi.post('/api/reports/reports/attendance', data),
  generateLeaveReport: (data) => nodeApi.post('/api/reports/reports/leave', data),
  generatePayrollReport: (data) => nodeApi.post('/api/reports/reports/payroll', data),
  generatePerformanceReport: (data) => nodeApi.post('/api/reports/reports/performance', data),
  generateTrainingReport: (data) => nodeApi.post('/api/reports/reports/training', data),
  generateRecruitmentReport: (data) => nodeApi.post('/api/reports/reports/recruitment', data),
  
  // Dashboard Statistics
  getDashboardStatistics: (params) => nodeApi.get('/api/reports/dashboard/statistics', { params }),
  
  // Report Management
  getReports: (params) => nodeApi.get('/api/reports/reports', { params }),
  exportReport: (id) => nodeApi.get(`/api/reports/reports/${id}/export`)
}
