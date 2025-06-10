const Performance = require("../models/Performance");
const Placement = require("../models/Placement"); // Add this

// Get all performances
exports.getAllPerformances = async(req, res, next) => {
    try {
        const { name } = req.query;
        let query = {};
        if (name) {
            query.name = new RegExp(name, "i");
        }
        const performances = await Performance.find(query);
        res.status(200).json({
            success: true,
            count: performances.length,
            data: performances,
        });
    } catch (error) {
        console.error("Error in getAllPerformances:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to fetch performances: ${error.message}`,
        });
    }
};

// Create a new performance
exports.createPerformance = async(req, res, next) => {
    try {
        const performance = await Performance.create(req.body);
        res.status(201).json({
            success: true,
            data: performance,
        });
    } catch (error) {
        console.error("Error in createPerformance:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to create performance: ${error.message}`,
        });
    }
};

// Update a performance by ID
exports.updatePerformance = async(req, res, next) => {
    try {
        const { id } = req.params;
        console.log(`Updating performance for ID: ${id}`);
        console.log("Request body:", req.body);

        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            console.warn(`Invalid performance ID: ${id}`);
            return res.status(400).json({
                success: false,
                error: "Invalid performance ID format",
            });
        }

        const { performance, projectsDone } = req.body;
        if (!performance || projectsDone === undefined) {
            console.warn("Update performance: Missing required fields (performance or projectsDone)");
            return res.status(400).json({
                success: false,
                error: "Performance rating and projects done are required",
            });
        }

        const validPerformances = ["Average", "Good", "Excellent"];
        if (!validPerformances.includes(performance)) {
            console.warn(`Invalid performance rating: ${performance}`);
            return res.status(400).json({
                success: false,
                error: "Performance rating must be Average, Good, or Excellent",
            });
        }

        if (!Number.isInteger(projectsDone) || projectsDone < 0 || projectsDone > 50) {
            console.warn(`Invalid projectsDone value: ${projectsDone}`);
            return res.status(400).json({
                success: false,
                error: "Projects done must be an integer between 0 and 50",
            });
        }

        const updatedPerformance = await Performance.findByIdAndUpdate(
            id, { performance, projectsDone }, { new: true, runValidators: true }
        );

        if (!updatedPerformance) {
            console.warn(`Performance not found with ID: ${id}`);
            return res.status(404).json({
                success: false,
                error: `Performance not found for ID: ${id}`,
            });
        }

        // Logic to handle Placement model
        if (performance === "Good" || performance === "Excellent") {
            // Add or update record in Placement
            await Placement.findOneAndUpdate({ email: updatedPerformance.email }, // Match by email to avoid duplicates
                {...updatedPerformance.toObject(), performance, projectsDone }, { upsert: true, new: true, runValidators: true }
            );
            console.log(`Added/Updated record in Placement for email: ${updatedPerformance.email}`);
        } else {
            // Remove from Placement if performance is Average
            await Placement.findOneAndDelete({ email: updatedPerformance.email });
            console.log(`Removed record from Placement for email: ${updatedPerformance.email}`);
        }

        console.log(`Performance updated with ID: ${updatedPerformance._id}`);
        res.status(200).json({
            success: true,
            message: "Performance updated successfully",
            data: updatedPerformance,
        });
    } catch (error) {
        console.error(`Error updating performance: ${error.message}`, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to update performance: ${error.message}`,
        });
    }
};

// Delete a performance by ID
exports.deletePerformance = async(req, res, next) => {
    try {
        const { id } = req.params;
        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            console.warn(`Invalid performance ID: ${id}`);
            return res.status(400).json({
                success: false,
                error: "Invalid performance ID format",
            });
        }

        const performance = await Performance.findByIdAndDelete(id);
        if (!performance) {
            console.warn(`Performance not found with ID: ${id}`);
            return res.status(404).json({
                success: false,
                error: "Performance not found",
            });
        }

        // Also delete from Placement if exists
        await Placement.findOneAndDelete({ email: performance.email });
        console.log(`Removed record from Placement for email: ${performance.email}`);

        console.log(`Performance deleted with ID: ${id}`);
        res.status(200).json({
            success: true,
            message: "Performance record deleted successfully",
            data: {},
        });
    } catch (error) {
        console.error(`Error deleting performance: ${error.message}`, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to delete performance: ${error.message}`,
        });
    }
};