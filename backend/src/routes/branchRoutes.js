const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const {
  createBranch,
  getAllBranches,
  getBranchById,
  updateBranch,
  deleteBranch,
  toggleBranchStatus
} = require('../controllers/branchController');

// Protected routes
router.post('/', authenticate, authorize('super_admin', 'hr_manager'), createBranch);
router.get('/', authenticate, getAllBranches);
router.get('/:id', authenticate, getBranchById);
router.put('/:id', authenticate, authorize('super_admin', 'hr_manager'), updateBranch);
router.delete('/:id', authenticate, authorize('super_admin'), deleteBranch);
router.patch('/:id/status', authenticate, authorize('super_admin', 'hr_manager'), toggleBranchStatus);

module.exports = router;