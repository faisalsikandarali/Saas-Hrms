const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const {
  checkIn,
  checkOut,
  getAttendanceRecords,
  getTodayStatus,
  getAttendanceSummary,
  exportAttendanceCSV,
  getAttendanceById,
  deleteAttendanceRecord,
  requestCorrection,
  handleCorrection,
  addBreak,
  endBreak,
  getDailyReport,
  getMonthlyReport
} = require('../controllers/attendanceController');

// Check-in and Check-out
router.post('/check-in', authenticate, checkIn);
router.post('/check-out', authenticate, checkOut);

// List all attendance records (with search, date & multi-tenant filters)
router.get('/', authenticate, getAttendanceRecords);

// Today's live status for current user (used by Dashboard & Mobile)
router.get('/today', authenticate, getTodayStatus);

// Overall attendance summary metrics
router.get('/summary', authenticate, getAttendanceSummary);

// Export attendance records to CSV
router.get('/export', authenticate, authorize('super_admin', 'company_admin', 'hr_manager', 'dept_manager'), exportAttendanceCSV);

// Reports (must come before /:id routes)
router.get('/reports/daily', authenticate, getDailyReport);
router.get('/reports/monthly', authenticate, getMonthlyReport);

// Individual attendance record & deletion
router.get('/:id', authenticate, getAttendanceById);
router.delete('/:id', authenticate, authorize('super_admin', 'company_admin', 'hr_manager'), deleteAttendanceRecord);

// Correction management
router.post('/:id/corrections', authenticate, authorize('super_admin', 'company_admin', 'hr_manager', 'employee'), requestCorrection);
router.patch('/:id/corrections', authenticate, authorize('super_admin', 'company_admin', 'hr_manager'), handleCorrection);

// Break management
router.post('/:id/breaks', authenticate, authorize('super_admin', 'company_admin', 'hr_manager', 'employee'), addBreak);
router.patch('/:id/breaks', authenticate, authorize('super_admin', 'company_admin', 'hr_manager', 'employee'), endBreak);

module.exports = router;