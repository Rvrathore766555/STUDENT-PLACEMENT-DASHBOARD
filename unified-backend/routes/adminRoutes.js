const express = require('express');
const router = express.Router();
const { adminLogin, adminRegister } = require('../controllers/adminController');

// Admin Login Route
router.post('/login', adminLogin);

// Admin Register Route
router.post('/register', adminRegister);
module.exports = router;