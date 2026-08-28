const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const {
  createDepartment,
  getAllDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment,
  toggleDepartmentStatus
} = require('../controllers/departmentController');

// Protected routes
router.post('/', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), createDepartment);
router.get('/', authenticate, getAllDepartments);
router.get('/:id', authenticate, getDepartmentById);
router.put('/:id', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), updateDepartment);
router.delete('/:id', authenticate, authorize('super_admin'), deleteDepartment);
router.patch('/:id/status', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), toggleDepartmentStatus);

module.exports = router;