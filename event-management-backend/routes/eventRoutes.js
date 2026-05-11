const express = require('express');
const router = express.Router();

const upload = require('../middleware/uploadMiddleware');
const { authenticateToken, requireRole } = require('../middleware/authMiddleware');
const {
    createEvent,
    updateEvent,
    deleteEvent,
    getEventById,
    getEvents,
    getMyEvents,
    getFeaturedEvents,
    uploadPoster
} = require('../controllers/eventController');

router.get('/', getEvents);
router.get('/mine', authenticateToken, requireRole('society', 'admin'), getMyEvents);
router.get('/featured', getFeaturedEvents);
router.get('/:id', getEventById);
router.post('/', authenticateToken, requireRole('society', 'admin'), createEvent);
router.put('/:id', authenticateToken, requireRole('society', 'admin'), updateEvent);
router.delete('/:id', authenticateToken, requireRole('society', 'admin'), deleteEvent);
router.post('/upload-poster', authenticateToken, requireRole('society', 'admin'), upload.single('poster'), uploadPoster);

module.exports = router;