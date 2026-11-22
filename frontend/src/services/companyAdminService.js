import { nodeApi } from './api';

export const companyAdminService = {
  getOverview: async () => {
    const res = await nodeApi.get('/api/company/overview');
    return res.data;
  },

  getProfile: async () => {
    const res = await nodeApi.get('/api/company/profile');
    return res.data;
  },

  updateProfile: async (profileData) => {
    const res = await nodeApi.patch('/api/company/profile', profileData);
    return res.data;
  },

  getUsers: async () => {
    const res = await nodeApi.get('/api/company/users');
    return res.data;
  },

  createUser: async (userData) => {
    const res = await nodeApi.post('/api/company/users', userData);
    return res.data;
  },

  resetPassword: async (userId, newPassword) => {
    const res = await nodeApi.patch(`/api/company/users/${userId}/password`, { newPassword });
    return res.data;
  },

  toggleStatus: async (userId) => {
    const res = await nodeApi.patch(`/api/company/users/${userId}/status`);
    return res.data;
  },

  deleteUser: async (userId) => {
    const res = await nodeApi.delete(`/api/company/users/${userId}`);
    return res.data;
  }
};

export default companyAdminService;
