const Placement = require("../models/Placement");

// Get all placements
exports.getAllPlacements = async (req, res, next) => {
    try {
        const placements = await Placement.find().sort({ createdAt: -1 }); // Sort by createdAt in descending order for LIFO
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

// Delete a single placement by ID
exports.deletePlacement = async (req, res, next) => {
    try {
        const placementId = req.params.id;
        const placement = await Placement.findByIdAndDelete(placementId);

        if (!placement) {
            return res.status(404).json({
                success: false,
                error: "Placement not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Placement deleted successfully",
        });
    } catch (error) {
        console.error("Error in deletePlacement:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to delete placement: ${error.message}`,
        });
    }
};

// Bulk delete placements by IDs
exports.bulkDeletePlacements = async (req, res, next) => {
    try {
        const { ids } = req.body;

        if (!Array.isArray(ids) || ids.length === 0) {
            return res.status(400).json({
                success: false,
                error: "Invalid or empty IDs array",
            });
        }

        const result = await Placement.deleteMany({ _id: { $in: ids } });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                success: false,
                error: "No placements found to delete",
            });
        }

        res.status(200).json({
            success: true,
            message: `${result.deletedCount} placements deleted successfully`,
        });
    } catch (error) {
        console.error("Error in bulkDeletePlacements:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to bulk delete placements: ${error.message}`,
        });
    }
};

// Update a single placement by ID
exports.updatePlacement = async (req, res, next) => {
    try {
        const placementId = req.params.id;
        const updateData = req.body;

        const placement = await Placement.findByIdAndUpdate(placementId, updateData, {
            new: true, // Return the updated document
            runValidators: true, // Ensure the updated data follows the schema validation
        });

        if (!placement) {
            return res.status(404).json({
                success: false,
                error: "Placement not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Placement updated successfully",
            data: placement,
        });
    } catch (error) {
        console.error("Error in updatePlacement:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to update placement: ${error.message}`,
        });
    }
};