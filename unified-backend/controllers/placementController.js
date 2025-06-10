const Placement = require("../models/Placement");

// Get all placements
exports.getAllPlacements = async(req, res, next) => {
    try {
        const placements = await Placement.find();
        res.status(200).json({
            success: true,
            count: placements.length,
            data: placements,
        });
    } catch (error) {
        console.error("Error in getAllPlacements:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to fetch placements: ${error.message}`,
        });
    }
};