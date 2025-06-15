const express = require("express");
const router = express.Router();
const { adminLogin, refreshToken } = require("../controllers/adminController");
const { authMiddleware } = require("../middleware/authMiddleware");

// Admin Login Route
router.post("/login", adminLogin);

// Get Current User Data
router.get("/me", authMiddleware, (req, res) => {
    res.status(200).json({
        success: true,
        user: {
            id: req.user._id,
            email: req.user.email,
            role: {
                id: req.user.role._id,
                name: req.user.role.name,
                permissions: req.user.role.permissions,
            },
        },
    });
});

// Refresh Token Route
router.post("/refresh-token", authMiddleware, refreshToken);

module.exports = router;