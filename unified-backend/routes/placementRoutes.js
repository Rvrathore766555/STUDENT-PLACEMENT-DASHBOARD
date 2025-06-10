const express = require("express");
const router = express.Router();
const { getAllPlacements } = require("../controllers/placementController");

router.get("/", getAllPlacements);

module.exports = router;