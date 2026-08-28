const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const {
  createShift,
  getAllShifts,
  getShiftById,
  updateShift,
  deleteShift,
  toggleShiftStatus,
  assignEmployee,
  removeEmployee,
  assignTeam,
  removeTeam,
  updateOvertimeRules,
  updateAttendanceRules
} = require('../controllers/shiftController');

// Protected routes
router.post('/', authenticate, authorize('super_admin', 'hr_manager'), createShift);
router.get('/', authenticate, getAllShifts);
router.get('/:id', authenticate, getShiftById);
router.put('/:id', authenticate, authorize('super_admin', 'hr_manager'), updateShift);
router.delete('/:id', authenticate, authorize('super_admin'), deleteShift);
router.patch('/:id/status', authenticate, authorize('super_admin', 'hr_manager'), toggleShiftStatus);

// Employee assignment management
router.post('/:id/employees', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), assignEmployee);
router.delete('/:id/employees', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), removeEmployee);

// Team assignment management
router.post('/:id/teams', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), assignTeam);
router.delete('/:id/teams', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), removeTeam);

// Rules management
router.patch('/:id/overtime-rules', authenticate, authorize('super_admin', 'hr_manager'), updateOvertimeRules);
router.patch('/:id/attendance-rules', authenticate, authorize('super_admin', 'hr_manager'), updateAttendanceRules);

module.exports = router;