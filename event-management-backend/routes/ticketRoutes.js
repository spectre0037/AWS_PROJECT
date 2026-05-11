const express = require('express');

const router = express.Router();

const { authenticateToken, requireRole } = require('../middleware/authMiddleware');
const {
	bookTicket,
	cancelTicket,
	getMyTickets,
	joinWaitlist,
	getTicketPdf,
	getTicketQr
} = require('../controllers/ticketController');

router.get('/mine', authenticateToken, requireRole('student', 'admin'), getMyTickets);
router.post('/book', authenticateToken, requireRole('student', 'admin'), bookTicket);
router.post('/waitlist', authenticateToken, requireRole('student', 'admin'), joinWaitlist);
router.post('/:id/cancel', authenticateToken, requireRole('student', 'admin'), cancelTicket);
router.get('/:id/pdf', authenticateToken, requireRole('student', 'admin'), getTicketPdf);
router.get('/:id/qr', authenticateToken, requireRole('student', 'admin'), getTicketQr);

module.exports = router;
