const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const {
  getSettings,
  updateSetting,
  bulkUpdateSettings,
  createLeavePolicy,
  getLeavePolicies,
  updateLeavePolicy,
  createHolidayCalendar,
  getHolidayCalendars,
  addHoliday,
  createDashboardConfig,
  getDashboardConfigs,
  updateDashboardConfig,
  getAuditLogs,
  getAuditLogStatistics
} = require('../controllers/settingsController');

// ============ Settings Routes ============
router.get('/settings', authenticate, getSettings);
router.patch('/settings/:organization/:category/:key', authenticate, authorize('super_admin', 'hr_manager'), updateSetting);
router.patch('/settings/:organization/bulk', authenticate, authorize('super_admin', 'hr_manager'), bulkUpdateSettings);

// ============ Leave Policy Routes ============
router.post('/leave-policies', authenticate, authorize('super_admin', 'hr_manager'), createLeavePolicy);
router.get('/leave-policies', authenticate, getLeavePolicies);
router.patch('/leave-policies/:id', authenticate, authorize('super_admin', 'hr_manager'), updateLeavePolicy);

// ============ Holiday Calendar Routes ============
router.post('/holiday-calendars', authenticate, authorize('super_admin', 'hr_manager'), createHolidayCalendar);
router.get('/holiday-calendars', authenticate, getHolidayCalendars);
router.post('/holiday-calendars/:id/holidays', authenticate, authorize('super_admin', 'hr_manager'), addHoliday);

// ============ Dashboard Config Routes ============
router.post('/dashboard-configs', authenticate, authorize('super_admin', 'hr_manager'), createDashboardConfig);
router.get('/dashboard-configs', authenticate, getDashboardConfigs);
router.patch('/dashboard-configs/:id', authenticate, authorize('super_admin', 'hr_manager'), updateDashboardConfig);

// ============ Audit Log Routes ============
router.get('/audit-logs', authenticate, authorize('super_admin', 'hr_manager'), getAuditLogs);
router.get('/audit-logs/statistics', authenticate, authorize('super_admin', 'hr_manager'), getAuditLogStatistics);

module.exports = router;