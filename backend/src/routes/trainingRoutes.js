const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const {
  createTraining,
  getTrainings,
  updateTraining,
  enrollEmployees,
  getEnrollments,
  updateEnrollmentProgress,
  markAttendance,
  getTrainingAttendance,
  createSkillAssessment,
  getSkillAssessments,
  compareAssessments,
  createCertification,
  getCertifications,
  getExpiringCertifications,
  createLearningPath,
  getLearningPaths,
  enrollInLearningPath,
  createTrainingEvaluation,
  getTrainingEvaluations,
  getTrainingEffectivenessReport,
  getEmployeeTrainingReport
} = require('../controllers/trainingController');

// ============ Training Routes ============
router.post('/trainings', authenticate, authorize('super_admin', 'hr_manager'), createTraining);
router.get('/trainings', authenticate, getTrainings);
router.patch('/trainings/:id', authenticate, authorize('super_admin', 'hr_manager'), updateTraining);

// ============ Enrollment Routes ============
router.post('/enrollments', authenticate, authorize('super_admin', 'hr_manager'), enrollEmployees);
router.get('/enrollments', authenticate, getEnrollments);
router.patch('/enrollments/:id/progress', authenticate, authorize('super_admin', 'hr_manager', 'employee'), updateEnrollmentProgress);

// ============ Training Attendance Routes ============
router.post('/attendance', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), markAttendance);
router.get('/attendance', authenticate, getTrainingAttendance);

// ============ Skill Assessment Routes ============
router.post('/skill-assessments', authenticate, authorize('super_admin', 'hr_manager', 'dept_manager'), createSkillAssessment);
router.get('/skill-assessments', authenticate, getSkillAssessments);
router.get('/skill-assessments/compare', authenticate, compareAssessments);

// ============ Certification Routes ============
router.post('/certifications', authenticate, authorize('super_admin', 'hr_manager'), createCertification);
router.get('/certifications', authenticate, getCertifications);
router.get('/certifications/expiring', authenticate, authorize('super_admin', 'hr_manager'), getExpiringCertifications);

// ============ Learning Path Routes ============
router.post('/learning-paths', authenticate, authorize('super_admin', 'hr_manager'), createLearningPath);
router.get('/learning-paths', authenticate, getLearningPaths);
router.post('/learning-paths/:id/enroll', authenticate, authorize('super_admin', 'hr_manager'), enrollInLearningPath);

// ============ Training Evaluation Routes ============
router.post('/evaluations', authenticate, authorize('super_admin', 'hr_manager', 'employee'), createTrainingEvaluation);
router.get('/evaluations', authenticate, getTrainingEvaluations);
router.get('/evaluations/effectiveness', authenticate, authorize('super_admin', 'hr_manager'), getTrainingEffectivenessReport);

// ============ Reports Routes ============
router.get('/reports/employee', authenticate, getEmployeeTrainingReport);

module.exports = router;