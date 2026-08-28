import { nodeApi } from './api'

export const performanceService = {
  // Goal Routes
  createGoal: (data) => nodeApi.post('/api/performance/goals', data),
  getGoals: (params) => nodeApi.get('/api/performance/goals', { params }),
  updateGoalProgress: (id, data) => nodeApi.patch(`/api/performance/goals/${id}/progress`, data),
  addGoalComment: (id, data) => nodeApi.post(`/api/performance/goals/${id}/comments`, data),
  
  // KPI Routes
  createKPI: (data) => nodeApi.post('/api/performance/kpis', data),
  getKPIs: (params) => nodeApi.get('/api/performance/kpis', { params }),
  updateKPIActual: (id, data) => nodeApi.patch(`/api/performance/kpis/${id}/actual`, data),
  
  // Performance Review Routes
  createPerformanceReview: (data) => nodeApi.post('/api/performance/reviews', data),
  getPerformanceReviews: (params) => nodeApi.get('/api/performance/reviews', { params }),
  submitPerformanceReview: (id) => nodeApi.patch(`/api/performance/reviews/${id}/submit`),
  acknowledgeReview: (id) => nodeApi.patch(`/api/performance/reviews/${id}/acknowledge`),
  
  // 360-Degree Feedback Routes
  createFeedback: (data) => nodeApi.post('/api/performance/feedback', data),
  getFeedback: (params) => nodeApi.get('/api/performance/feedback', { params }),
  get360FeedbackSummary: (params) => nodeApi.get('/api/performance/feedback/360-summary', { params }),
  
  // PIP Routes
  createPIP: (data) => nodeApi.post('/api/performance/pips', data),
  getPIPs: (params) => nodeApi.get('/api/performance/pips', { params }),
  activatePIP: (id) => nodeApi.patch(`/api/performance/pips/${id}/activate`),
  updatePIPProgress: (id, data) => nodeApi.patch(`/api/performance/pips/${id}/progress`, data),
  addWeeklyCheckin: (id, data) => nodeApi.post(`/api/performance/pips/${id}/checkin`, data),
  completePIP: (id) => nodeApi.patch(`/api/performance/pips/${id}/complete`),
  
  // Reports Routes
  getPerformanceReport: (params) => nodeApi.get('/api/performance/reports', { params })
}
