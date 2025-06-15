const express = require("express");
const router = express.Router();
const { adminLogin, refreshToken } = require("../controllers/adminController");
const { authMiddleware } = require("../middleware/authMiddleware");

// Admin Login Route
router.post("/login", adminLogin);

// Get Current User Data
router.get("/me", authMiddleware, (req, res) => {
    console.log("Fetching current user data for:", req.user.email); // Debugging log
    res.status(200).json({
        success: true,
        user: {
            id: req.user.id, // Changed to match req.user structure
            email: req.user.email,
            role: {
                id: req.user.role.id,
                name: req.user.role.name,
                permissions: req.user.role.permissions,
            },
        },
    });
});

// Refresh Token Route
router.post("/refresh-token", authMiddleware, refreshToken);

module.exports = router;