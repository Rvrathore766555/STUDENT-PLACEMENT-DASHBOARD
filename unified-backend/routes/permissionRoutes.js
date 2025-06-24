const express = require("express");
const router = express.Router();
const { createPermission, getAllPermissions } = require("../controllers/permissionController");

router
    .route("/")
    .post(createPermission)
    .get(getAllPermissions);

module.exports = router;