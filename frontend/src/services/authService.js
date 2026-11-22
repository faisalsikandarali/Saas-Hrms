import { nodeApi } from './api'

export const authService = {
  login: (email, password) => nodeApi.post('/api/auth/login', { email, password }),
  
  register: (userData) => nodeApi.post('/api/auth/register', {
    name: userData.name || userData.fullName || userData.full_name,
    email: userData.email,
    password: userData.password,
    role: userData.role || 'employee',
    organization: userData.organization,
    department: userData.department
  }),
  
  getCurrentUser: () => nodeApi.get('/api/auth/me'),
  
  getProfile: () => nodeApi.get('/api/auth/profile'),
  
  updateProfile: (profileData) => nodeApi.patch('/api/auth/profile', profileData),
  
  changePassword: (passwordData) => nodeApi.post('/api/auth/change-password', passwordData),
  
  logout: () => nodeApi.post('/api/auth/logout')
}
