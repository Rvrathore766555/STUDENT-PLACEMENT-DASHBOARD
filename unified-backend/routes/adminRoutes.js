const express = require('express');
const router = express.Router();
const { adminLogin, adminRegister, refreshToken } = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');

// Admin Login Route
router.post('/login', adminLogin);

// Admin Register Route
router.post('/refresh-token', authMiddleware, refreshToken);

module.exports = router;