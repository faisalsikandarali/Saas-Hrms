const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const {
  checkIn,
  checkOut,
  getAttendanceRecords,
  getAttendanceById,
  requestCorrection,
  handleCorrection,
  addBreak,
  endBreak,
  getDailyReport,
  getMonthlyReport
} = require('../controllers/attendanceController');

// Protected routes
router.post('/check-in', authenticate, checkIn);
router.post('/check-out', authenticate, checkOut);
router.get('/', authenticate, getAttendanceRecords);

// Reports (must come before /:id routes)
router.get('/reports/daily', authenticate, getDailyReport);
router.get('/reports/monthly', authenticate, getMonthlyReport);

// Individual attendance record
router.get('/:id', authenticate, getAttendanceById);

// Correction management
router.post('/:id/corrections', authenticate, authorize('super_admin', 'hr_manager', 'employee'), requestCorrection);
router.patch('/:id/corrections', authenticate, authorize('super_admin', 'hr_manager'), handleCorrection);

// Break management
router.post('/:id/breaks', authenticate, authorize('super_admin', 'hr_manager', 'employee'), addBreak);
router.patch('/:id/breaks', authenticate, authorize('super_admin', 'hr_manager', 'employee'), endBreak);

module.exports = router;