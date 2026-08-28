const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const {
  generateEmployeeReport,
  generateAttendanceReport,
  generateLeaveReport,
  generatePayrollReport,
  generatePerformanceReport,
  generateTrainingReport,
  generateRecruitmentReport,
  getDashboardStatistics,
  getReports,
  exportReport
} = require('../controllers/reportsController');

// ============ Report Generation Routes ============
router.post('/reports/employee', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), generateEmployeeReport);
router.post('/reports/attendance', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), generateAttendanceReport);
router.post('/reports/leave', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), generateLeaveReport);
router.post('/reports/payroll', authenticate, authorize('super_admin', 'hr_manager', 'payroll_finance'), generatePayrollReport);
router.post('/reports/performance', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), generatePerformanceReport);
router.post('/reports/training', authenticate, authorize('super_admin', 'hr_manager'), generateTrainingReport);
router.post('/reports/recruitment', authenticate, authorize('super_admin', 'hr_manager'), generateRecruitmentReport);

// ============ Dashboard Statistics ============
router.get('/dashboard/statistics', authenticate, getDashboardStatistics);

// ============ Report Management ============
router.get('/reports', authenticate, getReports);
router.get('/reports/:id/export', authenticate, exportReport);

module.exports = router;