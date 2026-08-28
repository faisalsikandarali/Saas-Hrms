const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const {
  createJobRequisition,
  getJobRequisitions,
  submitJobRequisition,
  approveJobRequisition,
  rejectJobRequisition,
  createJobOpening,
  getJobOpenings,
  publishJobOpening,
  createCandidate,
  getCandidates,
  createApplication,
  getApplications,
  updateApplicationStatus,
  scheduleInterview,
  getInterviews,
  createInterviewEvaluation,
  getInterviewEvaluations,
  createJobOffer,
  getJobOffers,
  sendJobOffer,
  createRecruitmentSource,
  getRecruitmentSources,
  getRecruitmentAnalytics
} = require('../controllers/recruitmentController');

// ============ Job Requisition Routes ============
router.post('/requisitions', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), createJobRequisition);
router.get('/requisitions', authenticate, getJobRequisitions);
router.patch('/requisitions/:id/submit', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), submitJobRequisition);
router.patch('/requisitions/:id/approve', authenticate, authorize('super_admin', 'hr_manager'), approveJobRequisition);
router.patch('/requisitions/:id/reject', authenticate, authorize('super_admin', 'hr_manager'), rejectJobRequisition);

// ============ Job Opening Routes ============
router.post('/openings', authenticate, authorize('super_admin', 'hr_manager'), createJobOpening);
router.get('/openings', authenticate, getJobOpenings);
router.patch('/openings/:id/publish', authenticate, authorize('super_admin', 'hr_manager'), publishJobOpening);

// ============ Candidate Routes ============
router.post('/candidates', authenticate, authorize('super_admin', 'hr_manager'), createCandidate);
router.get('/candidates', authenticate, getCandidates);

// ============ Application Routes ============
router.post('/applications', authenticate, authorize('super_admin', 'hr_manager', 'employee'), createApplication);
router.get('/applications', authenticate, getApplications);
router.patch('/applications/:id/status', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), updateApplicationStatus);

// ============ Interview Routes ============
router.post('/interviews', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), scheduleInterview);
router.get('/interviews', authenticate, getInterviews);

// ============ Interview Evaluation Routes ============
router.post('/interview-evaluations', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), createInterviewEvaluation);
router.get('/interview-evaluations', authenticate, getInterviewEvaluations);

// ============ Job Offer Routes ============
router.post('/offers', authenticate, authorize('super_admin', 'hr_manager'), createJobOffer);
router.get('/offers', authenticate, getJobOffers);
router.patch('/offers/:id/send', authenticate, authorize('super_admin', 'hr_manager'), sendJobOffer);

// ============ Recruitment Source Routes ============
router.post('/sources', authenticate, authorize('super_admin', 'hr_manager'), createRecruitmentSource);
router.get('/sources', authenticate, getRecruitmentSources);

// ============ Analytics Routes ============
router.get('/analytics', authenticate, authorize('super_admin', 'hr_manager'), getRecruitmentAnalytics);

module.exports = router;