const express = require('express');

const router = express.Router();

const {
    studentSignup,
    studentLogin,
    societyLogin,
    adminLogin,
    confirmStudentSignup,
    resendStudentConfirmationCode,
    getCurrentUser
} = require('../controllers/authController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.post('/student/signup', studentSignup);

router.post('/student/login', studentLogin);

router.post('/student/confirm', confirmStudentSignup);

router.post('/student/resend-code', resendStudentConfirmationCode);

router.post('/society/login', societyLogin);

router.post('/admin/login', adminLogin);

router.get('/me', authenticateToken, getCurrentUser);

module.exports = router;