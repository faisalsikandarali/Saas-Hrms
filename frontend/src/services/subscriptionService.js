import { nodeApi } from './api';

export const subscriptionService = {
  // Current tenant subscription
  getCurrent: () => nodeApi.get('/api/subscription/current'),

  // SaaS Super Admin view of all subscriptions & MRR
  getAll: () => nodeApi.get('/api/subscription/all'),

  // Update plan (upgrade/downgrade)
  updatePlan: (orgId, data) => nodeApi.patch(`/api/subscription/${orgId}/plan`, data),
  upgradePlan: (orgId, plan) => nodeApi.patch(`/api/subscription/${orgId}/plan`, { plan }),

  // Toggle status (suspend/reactivate)
  updateStatus: (orgId, status) => nodeApi.patch(`/api/subscription/${orgId}/status`, { status }),

  // Record payment invoice
  recordInvoice: (orgId, data) => nodeApi.post(`/api/subscription/${orgId}/invoice`, data)
};

export default subscriptionService;
