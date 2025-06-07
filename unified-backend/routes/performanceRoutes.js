const express = require("express");
const router = express.Router();
const {
  getAllPerformances,
  createPerformance,
} = require("../controllers/performanceController");

router.get("/", getAllPerformances);
router.post("/", createPerformance);

module.exports = router;