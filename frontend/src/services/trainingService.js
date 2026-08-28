import { nodeApi } from './api'

export const trainingService = {
  // Training Routes
  createTraining: (data) => nodeApi.post('/api/training/trainings', data),
  getTrainings: (params) => nodeApi.get('/api/training/trainings', { params }),
  updateTraining: (id, data) => nodeApi.patch(`/api/training/trainings/${id}`, data),
  
  // Enrollment Routes
  enrollEmployees: (data) => nodeApi.post('/api/training/enrollments', data),
  getEnrollments: (params) => nodeApi.get('/api/training/enrollments', { params }),
  updateEnrollmentProgress: (id, data) => nodeApi.patch(`/api/training/enrollments/${id}/progress`, data),
  
  // Training Attendance Routes
  markAttendance: (data) => nodeApi.post('/api/training/attendance', data),
  getTrainingAttendance: (params) => nodeApi.get('/api/training/attendance', { params }),
  
  // Skill Assessment Routes
  createSkillAssessment: (data) => nodeApi.post('/api/training/skill-assessments', data),
  getSkillAssessments: (params) => nodeApi.get('/api/training/skill-assessments', { params }),
  compareAssessments: (params) => nodeApi.get('/api/training/skill-assessments/compare', { params }),
  
  // Certification Routes
  createCertification: (data) => nodeApi.post('/api/training/certifications', data),
  getCertifications: (params) => nodeApi.get('/api/training/certifications', { params }),
  getExpiringCertifications: () => nodeApi.get('/api/training/certifications/expiring'),
  
  // Learning Path Routes
  createLearningPath: (data) => nodeApi.post('/api/training/learning-paths', data),
  getLearningPaths: (params) => nodeApi.get('/api/training/learning-paths', { params }),
  enrollInLearningPath: (id, data) => nodeApi.post(`/api/training/learning-paths/${id}/enroll`, data),
  
  // Training Evaluation Routes
  createTrainingEvaluation: (data) => nodeApi.post('/api/training/evaluations', data),
  getTrainingEvaluations: (params) => nodeApi.get('/api/training/evaluations', { params }),
  getTrainingEffectivenessReport: (params) => nodeApi.get('/api/training/evaluations/effectiveness', { params }),
  
  // Reports Routes
  getEmployeeTrainingReport: (params) => nodeApi.get('/api/training/reports/employee', { params })
}
