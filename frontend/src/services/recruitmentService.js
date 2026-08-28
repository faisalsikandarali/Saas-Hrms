import { nodeApi } from './api'

export const recruitmentService = {
  // Job Requisition Routes
  createJobRequisition: (data) => nodeApi.post('/api/recruitment/requisitions', data),
  getJobRequisitions: (params) => nodeApi.get('/api/recruitment/requisitions', { params }),
  submitJobRequisition: (id) => nodeApi.patch(`/api/recruitment/requisitions/${id}/submit`),
  approveJobRequisition: (id) => nodeApi.patch(`/api/recruitment/requisitions/${id}/approve`),
  rejectJobRequisition: (id) => nodeApi.patch(`/api/recruitment/requisitions/${id}/reject`),
  
  // Job Opening Routes
  createJobOpening: (data) => nodeApi.post('/api/recruitment/openings', data),
  getJobOpenings: (params) => nodeApi.get('/api/recruitment/openings', { params }),
  publishJobOpening: (id) => nodeApi.patch(`/api/recruitment/openings/${id}/publish`),
  
  // Candidate Routes
  createCandidate: (data) => nodeApi.post('/api/recruitment/candidates', data),
  getCandidates: (params) => nodeApi.get('/api/recruitment/candidates', { params }),
  
  // Application Routes
  createApplication: (data) => nodeApi.post('/api/recruitment/applications', data),
  getApplications: (params) => nodeApi.get('/api/recruitment/applications', { params }),
  updateApplicationStatus: (id, data) => nodeApi.patch(`/api/recruitment/applications/${id}/status`, data),
  
  // Interview Routes
  scheduleInterview: (data) => nodeApi.post('/api/recruitment/interviews', data),
  getInterviews: (params) => nodeApi.get('/api/recruitment/interviews', { params }),
  
  // Interview Evaluation Routes
  createInterviewEvaluation: (data) => nodeApi.post('/api/recruitment/interview-evaluations', data),
  getInterviewEvaluations: (params) => nodeApi.get('/api/recruitment/interview-evaluations', { params }),
  
  // Job Offer Routes
  createJobOffer: (data) => nodeApi.post('/api/recruitment/offers', data),
  getJobOffers: (params) => nodeApi.get('/api/recruitment/offers', { params }),
  sendJobOffer: (id) => nodeApi.patch(`/api/recruitment/offers/${id}/send`),
  
  // Recruitment Source Routes
  createRecruitmentSource: (data) => nodeApi.post('/api/recruitment/sources', data),
  getRecruitmentSources: (params) => nodeApi.get('/api/recruitment/sources', { params }),
  
  // Analytics Routes
  getRecruitmentAnalytics: (params) => nodeApi.get('/api/recruitment/analytics', { params })
}
