const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const {
  createTeam,
  getAllTeams,
  getTeamById,
  updateTeam,
  deleteTeam,
  toggleTeamStatus,
  addTeamMember,
  removeTeamMember,
  updateTeamLeader
} = require('../controllers/teamController');

// Protected routes
router.post('/', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), createTeam);
router.get('/', authenticate, getAllTeams);
router.get('/:id', authenticate, getTeamById);
router.put('/:id', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), updateTeam);
router.delete('/:id', authenticate, authorize('super_admin', 'hr_manager'), deleteTeam);
router.patch('/:id/status', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), toggleTeamStatus);

// Team member management
router.post('/:id/members', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), addTeamMember);
router.delete('/:id/members', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), removeTeamMember);
router.patch('/:id/leader', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), updateTeamLeader);

module.exports = router;