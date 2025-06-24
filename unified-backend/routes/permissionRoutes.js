const express = require("express");
const router = express.Router();
const { createPermission, getAllPermissions } = require("../controllers/permissionController");
const { authMiddleware, restrictTo } = require("../middleware/authMiddleware");

router
    .route("/")
    .post(authMiddleware, restrictTo(["StudentDetail:Create", "Role:Create", "StudentOnboard:Create", "Performance:Create", "PlacementDetails:Create", "FinalRecord:Create"]), createPermission)
    .get(authMiddleware, restrictTo(["StudentDetail:View", "Role:View", "StudentOnboard:View", "Performance:View", "PlacementDetails:View", "FinalRecord:View"]), getAllPermissions);

module.exports = router;