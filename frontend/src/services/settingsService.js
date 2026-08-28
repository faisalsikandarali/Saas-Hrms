import { nodeApi } from './api'

export const settingsService = {
  // Settings Routes
  getSettings: (params) => nodeApi.get('/api/settings/settings', { params }),
  updateSetting: (organization, category, key, data) => nodeApi.patch(`/api/settings/settings/${organization}/${category}/${key}`, data),
  bulkUpdateSettings: (organization, data) => nodeApi.patch(`/api/settings/settings/${organization}/bulk`, data),
  
  // Leave Policy Routes
  createLeavePolicy: (data) => nodeApi.post('/api/settings/leave-policies', data),
  getLeavePolicies: (params) => nodeApi.get('/api/settings/leave-policies', { params }),
  updateLeavePolicy: (id, data) => nodeApi.patch(`/api/settings/leave-policies/${id}`, data),
  
  // Holiday Calendar Routes
  createHolidayCalendar: (data) => nodeApi.post('/api/settings/holiday-calendars', data),
  getHolidayCalendars: (params) => nodeApi.get('/api/settings/holiday-calendars', { params }),
  addHoliday: (id, data) => nodeApi.post(`/api/settings/holiday-calendars/${id}/holidays`, data),
  
  // Dashboard Config Routes
  createDashboardConfig: (data) => nodeApi.post('/api/settings/dashboard-configs', data),
  getDashboardConfigs: (params) => nodeApi.get('/api/settings/dashboard-configs', { params }),
  updateDashboardConfig: (id, data) => nodeApi.patch(`/api/settings/dashboard-configs/${id}`, data),
  
  // Audit Log Routes
  getAuditLogs: (params) => nodeApi.get('/api/settings/audit-logs', { params }),
  getAuditLogStatistics: (params) => nodeApi.get('/api/settings/audit-logs/statistics', { params })
}
