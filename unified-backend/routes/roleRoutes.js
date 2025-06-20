// roleRoutes.js
const express = require("express");
const router = express.Router();
const { createRole, getAllRoles } = require("../controllers/roleController");
const { authMiddleware, restrictTo } = require("../middleware/authMiddleware");
const Role = require("../models/Role");

router
    .route("/")
    .post(authMiddleware, createRole)
    .get(authMiddleware, getAllRoles);

// Temporary Route to Check Sumit Role Data (for debugging)
router.get("/check-sumit", async(req, res) => {
    try {
        const sumitRole = await Role.findOne({ name: "sumit" }).populate('permissions', 'name');
        if (!sumitRole) {
            return res.status(404).json({ message: "Sumit role not found" });
        }
        res.status(200).json({ success: true, data: sumitRole });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// Temporary Route to Check Admin Role Data in Roles Collection (for debugging)
router.get("/check-admin-roles", async(req, res) => {
    try {
        const adminRole = await Role.findOne({ email: "admin@asd.com" }).populate('permissions', 'name');
        if (!adminRole) {
            return res.status(404).json({ message: "Admin role not found in roles collection" });
        }
        res.status(200).json({ success: true, data: adminRole });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

module.exports = router;