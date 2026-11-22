const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const {
  createLeaveType,
  getAllLeaveTypes,
  updateLeaveType,
  deleteLeaveType,
  initializeLeaveBalance,
  getLeaveBalance,
  updateLeaveBalance,
  createLeaveRequest,
  getLeaveRequests,
  getLeaveById,
  handleLeaveApproval,
  cancelLeave,
  deleteLeaveRequest
} = require('../controllers/leaveController');

// ============ Leave Type Routes ============
router.post('/types', authenticate, authorize('super_admin', 'company_admin', 'hr_manager'), createLeaveType);
router.get('/types', authenticate, getAllLeaveTypes);
router.put('/types/:id', authenticate, authorize('super_admin', 'company_admin', 'hr_manager'), updateLeaveType);
router.delete('/types/:id', authenticate, authorize('super_admin', 'company_admin'), deleteLeaveType);

// ============ Leave Balance Routes ============
router.post('/balance/initialize', authenticate, authorize('super_admin', 'company_admin', 'hr_manager'), initializeLeaveBalance);
router.get('/balance', authenticate, getLeaveBalance);
router.put('/balance/:id', authenticate, authorize('super_admin', 'company_admin', 'hr_manager'), updateLeaveBalance);

// ============ Leave Request Routes ============
router.post('/', authenticate, authorize('super_admin', 'company_admin', 'hr_manager', 'dept_manager', 'employee'), createLeaveRequest);
router.get('/', authenticate, getLeaveRequests);
router.get('/:id', authenticate, getLeaveById);
router.patch('/:id/approve', authenticate, authorize('super_admin', 'company_admin', 'hr_manager', 'dept_manager'), handleLeaveApproval);
router.post('/:id/cancel', authenticate, authorize('super_admin', 'company_admin', 'hr_manager', 'dept_manager', 'employee'), cancelLeave);
router.delete('/:id', authenticate, authorize('super_admin', 'company_admin'), deleteLeaveRequest);

module.exports = router;