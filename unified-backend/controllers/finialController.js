const Finial = require("../models/final");
const Placement = require("../models/Placement");

// Create a new finial record
exports.createFinial = async (req, res, next) => {
    try {
        const { name, email, phoneNo, callResponse, interviewCount, companyName, batch } = req.body;

        // Find the placement record to get additional fields
        const placement = await Placement.findOne({ name, email, phoneNo });
        if (!placement) {
            return res.status(404).json({
                success: false,
                error: "Placement record not found",
            });
        }

        const finialData = {
            name,
            email,
            phoneNo,
            batch: placement.batch,
            startYear: placement.startYear,
            endYear: placement.endYear,
            courseName: placement.courseName,
            skills: placement.skills,
            resume: placement.resume,
            hrRound: placement.hrRound,
            techRound: placement.techRound,
            alignedInternship: placement.alignedInternship,
            companyName,
            domain: placement.domain,
            hrContact: placement.hrContact || "",
            internshipstartdate: placement.internshipstartdate,
            internshipenddate: placement.internshipenddate,
            internshipCompletionDate: placement.internshipCompletionDate,
            performance: placement.performance,
            projectsDone: placement.projectsDone,
            callResponse,
            batchname: batch,
            company: companyName,
            interviewCount: parseInt(interviewCount),
        };

        const finial = new Finial(finialData);
        await finial.save();

        res.status(201).json({
            success: true,
            message: "Finial record created successfully",
            data: finial,
        });
    } catch (error) {
        console.error("Error in createFinial:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to create finial record: ${error.message}`,
        });
    }
};

// Get all finial records
exports.getAllFinials = async (req, res, next) => {
    try {
        const finials = await Finial.find();
        res.status(200).json({
            success: true,
            count: finials.length,
            data: finials,
        });
    } catch (error) {
        console.error("Error in getAllFinials:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to fetch finial records: ${error.message}`,
        });
    }
};

// Delete a single finial record by ID
exports.deleteFinial = async (req, res, next) => {
    try {
        const finialId = req.params.id;
        const finial = await Finial.findByIdAndDelete(finialId);

        if (!finial) {
            return res.status(404).json({
                success: false,
                error: "Finial record not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Finial record deleted successfully",
        });
    } catch (error) {
        console.error("Error in deleteFinial:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to delete finial record: ${error.message}`,
        });
    }
};

// Bulk delete finial records by IDs
exports.bulkDeleteFinials = async (req, res, next) => {
    try {
        const { ids } = req.body;

        if (!Array.isArray(ids) || ids.length === 0) {
            return res.status(400).json({
                success: false,
                error: "Invalid or empty IDs array",
            });
        }

        const result = await Finial.deleteMany({ _id: { $in: ids } });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                success: false,
                error: "No finial records found to delete",
            });
        }

        res.status(200).json({
            success: true,
            message: `${result.deletedCount} finial records deleted successfully`,
        });
    } catch (error) {
        console.error("Error in bulkDeleteFinials:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to bulk delete finial records: ${error.message}`,
        });
    }
};

// Update a single finial record by ID
exports.updateFinial = async (req, res, next) => {
    try {
        const finialId = req.params.id;
        const updateData = req.body;

        const finial = await Finial.findByIdAndUpdate(finialId, updateData, {
            new: true,
            runValidators: true,
        });

        if (!finial) {
            return res.status(404).json({
                success: false,
                error: "Finial record not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Finial record updated successfully",
            data: finial,
        });
    } catch (error) {
        console.error("Error in updateFinial:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to update finial record: ${error.message}`,
        });
    }
};