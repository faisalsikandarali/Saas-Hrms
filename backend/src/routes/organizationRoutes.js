const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const {
  createOrganization,
  getAllOrganizations,
  getOrganizationById,
  updateOrganization,
  deleteOrganization,
  toggleOrganizationStatus
} = require('../controllers/organizationController');

// Public routes (if any)
// router.get('/public', getPublicOrganizations);

// Protected routes
router.post('/', authenticate, authorize('super_admin'), createOrganization);
router.get('/', authenticate, getAllOrganizations);
router.get('/:id', authenticate, getOrganizationById);
router.put('/:id', authenticate, authorize('super_admin'), updateOrganization);
router.delete('/:id', authenticate, authorize('super_admin'), deleteOrganization);
router.patch('/:id/status', authenticate, authorize('super_admin'), toggleOrganizationStatus);

module.exports = router;