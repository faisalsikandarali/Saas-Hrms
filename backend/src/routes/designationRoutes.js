const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const {
  createDesignation,
  getAllDesignations,
  getDesignationById,
  updateDesignation,
  deleteDesignation,
  toggleDesignationStatus
} = require('../controllers/designationController');

// Protected routes
router.post('/', authenticate, authorize('super_admin', 'hr_manager'), createDesignation);
router.get('/', authenticate, getAllDesignations);
router.get('/:id', authenticate, getDesignationById);
router.put('/:id', authenticate, authorize('super_admin', 'hr_manager'), updateDesignation);
router.delete('/:id', authenticate, authorize('super_admin'), deleteDesignation);
router.patch('/:id/status', authenticate, authorize('super_admin', 'hr_manager'), toggleDesignationStatus);

module.exports = router;