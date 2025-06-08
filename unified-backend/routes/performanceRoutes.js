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
router.put("/:id", updatePerformance); // Changed from patch to put
router.delete("/:id", deletePerformance);

module.exports = router;