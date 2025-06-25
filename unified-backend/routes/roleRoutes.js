const express = require("express");
const router = express.Router();
const { roleLogin, refreshToken, createRole, getCurrentUser, getAllRoles, updateRole, deleteRole } = require("../controllers/roleController");
const { authMiddleware, restrictTo } = require("../middleware/authMiddleware");

router.post("/login", roleLogin);
router.post("/refresh-token", authMiddleware, refreshToken);
router.get("/me", authMiddleware, getCurrentUser);
router.use(authMiddleware);
router.get("/", restrictTo("Role:View"), getAllRoles);
router.post("/", restrictTo("Role:Create"), createRole);
router.put("/:id", restrictTo("Role:Update"), updateRole);
router.delete("/:id", restrictTo("Role:Delete"), deleteRole);

module.exports = router;