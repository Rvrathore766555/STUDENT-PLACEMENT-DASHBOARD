const express = require("express");
const router = express.Router();
const {
    getAllPlacements,
    getPlacementById,
    createPlacement,
    updatePlacement,
    patchPlacement,
    deletePlacement,
    bulkDeletePlacements
} = require("../controllers/placementController");

router.get("/", getAllPlacements);
router.get("/:id", getPlacementById);
router.post("/", createPlacement);
router.put("/:id", updatePlacement);
router.patch("/:id", patchPlacement);
router.delete("/:id", deletePlacement);
router.delete("/", bulkDeletePlacements);

module.exports = router;