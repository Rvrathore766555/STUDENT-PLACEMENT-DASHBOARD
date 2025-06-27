const express = require("express");
const router = express.Router();
const {
  roleLogin,
  refreshToken,
  createRole,
  getCurrentUser,
  getAllRoles,
  updateRole,
  deleteRole,
} = require("../controllers/roleController");
const { authMiddleware, restrictTo } = require("../middleware/authMiddleware");

// Routes
router.post("/login", roleLogin);
router.post("/refresh-token", authMiddleware, refreshToken);
router.post("/", authMiddleware, restrictTo("Role:Create"), createRole);
router.get("/me", authMiddleware, getCurrentUser);
router.get("/", authMiddleware, restrictTo("Role:View"), getAllRoles);
router.put("/:id", authMiddleware, updateRole); // Removed restrictTo("Role:Update")
router.delete("/:id", authMiddleware, restrictTo("Role:Delete"), deleteRole);

module.exports = router;