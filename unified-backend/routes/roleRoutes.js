const express = require("express");
const router = express.Router();
const { createRole, getAllRoles } = require("../controllers/roleController");

router.route("/").post(createRole).get(getAllRoles);

module.exports = router;