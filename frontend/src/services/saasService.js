import { nodeApi } from './api';

export const saasService = {
  getCompaniesOverview: async () => {
    const res = await nodeApi.get('/api/saas/companies-overview');
    return res.data;
  },

  registerCompany: async (companyData) => {
    const res = await nodeApi.post('/api/saas/register-company', companyData);
    return res.data;
  }
};

export default saasService;
