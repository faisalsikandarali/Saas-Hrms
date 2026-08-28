const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const {
  createGoal,
  getGoals,
  updateGoalProgress,
  addGoalComment,
  createKPI,
  getKPIs,
  updateKPIActual,
  createPerformanceReview,
  getPerformanceReviews,
  submitPerformanceReview,
  acknowledgeReview,
  createFeedback,
  getFeedback,
  get360FeedbackSummary,
  createPIP,
  getPIPs,
  activatePIP,
  updatePIPProgress,
  addWeeklyCheckin,
  completePIP,
  getPerformanceReport
} = require('../controllers/performanceController');

// ============ Goal Routes ============
router.post('/goals', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), createGoal);
router.get('/goals', authenticate, getGoals);
router.patch('/goals/:id/progress', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager', 'employee'), updateGoalProgress);
router.post('/goals/:id/comments', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager', 'employee'), addGoalComment);

// ============ KPI Routes ============
router.post('/kpis', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), createKPI);
router.get('/kpis', authenticate, getKPIs);
router.patch('/kpis/:id/actual', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), updateKPIActual);

// ============ Performance Review Routes ============
router.post('/reviews', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), createPerformanceReview);
router.get('/reviews', authenticate, getPerformanceReviews);
router.patch('/reviews/:id/submit', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), submitPerformanceReview);
router.patch('/reviews/:id/acknowledge', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager', 'employee'), acknowledgeReview);

// ============ 360-Degree Feedback Routes ============
router.post('/feedback', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager', 'employee'), createFeedback);
router.get('/feedback', authenticate, getFeedback);
router.get('/feedback/360-summary', authenticate, get360FeedbackSummary);

// ============ PIP Routes ============
router.post('/pips', authenticate, authorize('super_admin', 'hr_manager'), createPIP);
router.get('/pips', authenticate, getPIPs);
router.patch('/pips/:id/activate', authenticate, authorize('super_admin', 'hr_manager'), activatePIP);
router.patch('/pips/:id/progress', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager', 'employee'), updatePIPProgress);
router.post('/pips/:id/checkin', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), addWeeklyCheckin);
router.patch('/pips/:id/complete', authenticate, authorize('super_admin', 'hr_manager'), completePIP);

// ============ Reports Routes ============
router.get('/reports', authenticate, getPerformanceReport);

module.exports = router;