const express = require('express');

const router = express.Router();

const { authenticateToken, requireRole } = require('../middleware/authMiddleware');
const {
	getAdminStats,
	getAllUsers,
	moderateEvent,
	getPlatformAnalytics
} = require('../controllers/adminController');

router.use(authenticateToken, requireRole('admin'));

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.get('/analytics', getPlatformAnalytics);
router.post('/events/:id/moderate', moderateEvent);

module.exports = router;
