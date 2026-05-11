import api from './api';

const authService = {
  studentSignup: (payload) => api.post('/auth/student/signup', payload),
  studentLogin: (payload) => api.post('/auth/student/login', payload),
  societyLogin: (payload) => api.post('/auth/society/login', payload),
  adminLogin: (payload) => api.post('/auth/admin/login', payload),
  me: () => api.get('/auth/me')
};

export default authService;