import api from './api';

const adminService = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  getAnalytics: () => api.get('/admin/analytics'),
  moderateEvent: (id, payload) => api.post(`/admin/events/${id}/moderate`, payload)
};

export default adminService;