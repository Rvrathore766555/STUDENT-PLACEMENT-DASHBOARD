const express = require("express");
const router = express.Router();
const {
    getAllPerformances,
    createPerformance,
    updatePerformance,
    deletePerformance,
} = require("../controllers/performanceController");

router.get("/", getAllPerformances);
router.post("/", createPerformance);
router.patch("/:id", updatePerformance);
router.delete("/:id", deletePerformance);

module.exports = router;