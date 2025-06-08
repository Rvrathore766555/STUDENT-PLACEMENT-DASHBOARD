const Performance = require("../models/Performance");

// Get all performances
exports.getAllPerformances = async(req, res, next) => {
    try {
        const performances = await Performance.find();
        res.status(200).json({
            success: true,
            count: performances.length,
            data: performances,
        });
    } catch (error) {
        next(error);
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
        next(error);
    }
};

// Update a performance by ID
exports.updatePerformance = async(req, res, next) => {
    try {
        const { id } = req.params;
        console.log(`Updating performance for ID: ${id}`); // Add log
        console.log("Request body:", req.body); // Add log
        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            console.warn(`Invalid performance ID: ${id}`);
            return res.status(400).json({
                success: false,
                error: "Invalid performance ID format",
            });
        }
        if (!req.body || Object.keys(req.body).length === 0) {
            console.warn("Update performance: Empty request body received");
            return res.status(400).json({
                success: false,
                error: "Request body cannot be empty",
            });
        }
        const performance = await Performance.findByIdAndUpdate(
            id,
            req.body, {
                new: true,
                runValidators: true,
            }
        );
        if (!performance) {
            console.warn(`Performance not found with ID: ${id}`); // Add log
            return res.status(404).json({
                success: false,
                error: `Performance not found for ID: ${id}`,
            });
        }
        console.log(`Performance updated with ID: ${performance._id}`); // Add log
        res.status(200).json({
            success: true,
            data: performance,
        });
    } catch (error) {
        console.error(`Error updating performance: ${error.message}`);
        next(error);
    }
};

// Delete a performance by ID
exports.deletePerformance = async(req, res, next) => {
    try {
        const performance = await Performance.findByIdAndDelete(req.params.id);
        if (!performance) {
            return res.status(404).json({
                success: false,
                error: "Performance not found",
            });
        }
        res.status(200).json({
            success: true,
            data: {},
        });
    } catch (error) {
        next(error);
    }
};