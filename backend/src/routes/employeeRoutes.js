const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const { checkSeatLimit, checkSubscriptionStatus } = require('../middleware/tenantMiddleware');
const { buildSearchFilter } = require('../middleware/searchFilterMiddleware');
const {
  createEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  toggleEmployeeStatus,
  addSkill,
  removeSkill,
  addCertification,
  updateDocument,
  addPerformanceReview,
  updateTeamAssignment,
  updateDesignation,
  searchEmployees,
  bulkImportEmployees,
  bulkExportEmployees
} = require('../controllers/employeeController');

// Protected routes
router.post('/', authenticate, checkSubscriptionStatus, checkSeatLimit, authorize('super_admin', 'company_admin', 'hr_manager'), createEmployee);
router.get('/', authenticate, buildSearchFilter, getAllEmployees);
router.get('/search', authenticate, buildSearchFilter, searchEmployees);
router.get('/:id', authenticate, getEmployeeById);
router.put('/:id', authenticate, authorize('super_admin', 'company_admin', 'hr_manager'), updateEmployee);
router.delete('/:id', authenticate, authorize('super_admin', 'company_admin'), deleteEmployee);
router.patch('/:id/status', authenticate, authorize('super_admin', 'company_admin', 'hr_manager'), toggleEmployeeStatus);

// Bulk operations
router.post('/bulk/import', authenticate, authorize('super_admin', 'company_admin', 'hr_manager'), bulkImportEmployees);
router.get('/bulk/export', authenticate, authorize('super_admin', 'company_admin', 'hr_manager'), bulkExportEmployees);

// Skills management
router.post('/:id/skills', authenticate, authorize('super_admin', 'company_admin', 'hr_manager', 'employee'), addSkill);
router.delete('/:id/skills', authenticate, authorize('super_admin', 'company_admin', 'hr_manager', 'employee'), removeSkill);

// Certifications management
router.post('/:id/certifications', authenticate, authorize('super_admin', 'company_admin', 'hr_manager', 'employee'), addCertification);

// Documents management
router.patch('/:id/documents', authenticate, authorize('super_admin', 'company_admin', 'hr_manager', 'employee'), updateDocument);

// Performance management
router.post('/:id/performance-reviews', authenticate, authorize('super_admin', 'company_admin', 'hr_manager'), addPerformanceReview);

// Assignment management
router.patch('/:id/team', authenticate, authorize('super_admin', 'company_admin', 'hr_manager', 'dept_manager'), updateTeamAssignment);
router.patch('/:id/designation', authenticate, authorize('super_admin', 'company_admin', 'hr_manager'), updateDesignation);

module.exports = router;