const express = require("express");
const router = express.Router();
const { createRole, getAllRoles, updateRole, deleteRole } = require("../controllers/roleController");
const { authMiddleware, restrictTo } = require("../middleware/authMiddleware");

// router.use(authMiddleware); // Temporary comment for testing
router.get("/", /*restrictTo("Role:View"),*/ getAllRoles);
router.post("/", /*restrictTo("Role:Create"),*/ createRole);
router.put("/:id", /*restrictTo("Role:Update"),*/ updateRole);
router.delete("/:id", /*restrictTo("Role:Delete"),*/ deleteRole);

module.exports = router;