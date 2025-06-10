const express = require("express");
const router = express.Router();
const { getAllPlacements, deletePlacement, bulkDeletePlacements, updatePlacement } = require("../controllers/placementController");

router.get("/", getAllPlacements);
router.delete("/:id", deletePlacement); // Single placement delete
router.delete("/", bulkDeletePlacements); // Bulk delete
router.put("/:id", updatePlacement); // Update placement

module.exports = router;