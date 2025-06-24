const express = require("express");
const router = express.Router();
const { createPermission, getAllPermissions, getPermissionById } = require("../controllers/permissionController");

router
    .route("/")
    .post(createPermission)
    .get(getAllPermissions);

router
    .route("/:id")
    .get(getPermissionById);

module.exports = router;