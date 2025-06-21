const express = require("express");
const router = express.Router();
const { createRole, getAllRoles } = require("../controllers/roleController");
const { authMiddleware, restrictTo } = require("../middleware/authMiddleware");

// Apply authentication middleware to all routes
router.use(authMiddleware);

// Get all roles (requires Role:View)
router.get("/", restrictTo("Role:View"), getAllRoles);

// Create a new role (requires Role:Create)
router.post("/", restrictTo("Role:Create"), createRole);

module.exports = router;