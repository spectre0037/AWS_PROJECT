import api from './api';

const ticketService = {
  bookTicket: (eventId) => api.post('/tickets/book', { eventId }),
  joinWaitlist: (eventId) => api.post('/tickets/waitlist', { eventId }),
  cancelTicket: (ticketId) => api.post(`/tickets/${ticketId}/cancel`),
  getMyTickets: () => api.get('/tickets/mine'),
  getTicketQr: (ticketId) => api.get(`/tickets/${ticketId}/qr`),
  getTicketPdf: (ticketId) => api.get(`/tickets/${ticketId}/pdf`, { responseType: 'blob' })
};

export default ticketService;