import api from './api';

const eventService = {
  getEvents: (params) => api.get('/events', { params }),
  getFeaturedEvents: () => api.get('/events/featured'),
  getEventById: (id) => api.get(`/events/${id}`),
  getMyEvents: () => api.get('/events/mine'),
  createEvent: (payload) => api.post('/events', payload),
  updateEvent: (id, payload) => api.put(`/events/${id}`, payload),
  deleteEvent: (id) => api.delete(`/events/${id}`),
  uploadPoster: (formData) => api.post('/events/upload-poster', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
};

export default eventService;