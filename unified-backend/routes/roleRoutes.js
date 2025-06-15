const express = require("express");
const router = express.Router();
const { createRole, getAllRoles } = require("../controllers/roleController");
const { authMiddleware, restrictTo } = require("../middleware/authMiddleware");
const Role = require("../models/Role");

router
    .route("/")
    .post(authMiddleware, restrictTo("Role:Create"), createRole)
    .get(authMiddleware, restrictTo("Role:View"), getAllRoles);



module.exports = router;