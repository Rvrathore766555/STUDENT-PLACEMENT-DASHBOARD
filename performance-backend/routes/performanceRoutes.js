const express = require("express");
const router = express.Router();
const Performance = require("../models/Performance");

// Create a new performance record
router.post("/", async(req, res) => {
    try {
        const {
            name,
            email,
            phone,
            startYear,
            endYear,
            batch,
            course,
            internship,
            company,
            skills,
            hrRound,
            techRound,
            resume,
            hrContact,
            domain,
        } = req.body;

        if (!name || !email || !phone || !startYear || !endYear) {
            return res.status(400).json({ message: "Name, email, phone, start date, and end date are required." });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: "Invalid email format." });
        }

        const phoneString = phone.toString().trim();
        if (!/^\d{10}$/.test(phoneString)) {
            return res.status(400).json({ message: "Phone number must be exactly 10 digits." });
        }

        const dateRegex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/;
        if (!dateRegex.test(startYear)) {
            return res.status(400).json({ message: "Start date must be in DD/MM/YYYY format." });
        }
        if (!dateRegex.test(endYear)) {
            return res.status(400).json({ message: "End date must be in DD/MM/YYYY format." });
        }

        const [startDay, startMonth, startYearNum] = startYear.split("/").map(Number);
        const [endDay, endMonth, endYearNum] = endYear.split("/").map(Number);
        const startDate = new Date(startYearNum, startMonth - 1, startDay);
        const endDate = new Date(endYearNum, endMonth - 1, endDay);

        if (isNaN(startDate) || isNaN(endDate)) {
            return res.status(400).json({ message: "Invalid date format." });
        }

        if (endDate <= startDate) {
            return res.status(400).json({ message: "End date must be greater than start date." });
        }

        if (skills && !Array.isArray(skills)) {
            return res.status(400).json({ message: "Skills must be an array of strings." });
        }

        const newRecord = new Performance({
            name: name.trim(),
            email: email.trim(),
            phone: phoneString,
            startYear: startYear.trim(),
            endYear: endYear.trim(),
            batch: batch ? batch.trim() : undefined,
            course: course ? course.trim() : undefined,
            internship: internship ? internship.trim() : undefined,
            company: company ? company.trim() : undefined,
            skills: skills || [],
            hrRound: hrRound ? hrRound.trim() : undefined,
            techRound: techRound ? techRound.trim() : undefined,
            resume: resume ? resume.trim() : undefined,
            hrContact: hrContact ? hrContact.trim() : undefined,
            domain: domain ? domain.trim() : undefined,
        });

        const savedRecord = await newRecord.save();
        res.status(201).json(savedRecord);
    } catch (error) {
        console.error("Error in POST /api/performance:", error);
        if (error.name === "ValidationError") {
            const errors = Object.values(error.errors).map((err) => err.message).join(", ");
            return res.status(400).json({ message: `Validation failed: ${errors}` });
        }
        if (error.code === 11000) {
            return res.status(400).json({ message: "Email already exists." });
        }
        res.status(500).json({ message: "Server error while saving record.", error: error.message });
    }
});

// Get all performance records
router.get("/", async(req, res) => {
    try {
        const records = await Performance.find();
        res.status(200).json(records);
    } catch (error) {
        console.error("Error in GET /api/performance:", error.message);
        res.status(500).json({ message: "Failed to fetch performance records", error: error.message });
    }
});

// Update a performance record
router.put("/:id", async(req, res) => {
    try {
        const record = await Performance.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!record) {
            return res.status(404).json({ message: "Record not found" });
        }
        res.status(200).json(record);
    } catch (error) {
        console.error("Error in PUT /api/performance/:id:", error.message);
        res.status(500).json({ message: "Failed to update performance record", error: error.message });
    }
});

// Delete a performance record
router.delete("/:id", async(req, res) => {
    try {
        const record = await Performance.findByIdAndDelete(req.params.id);
        if (!record) {
            return res.status(404).json({ message: "Record not found" });
        }
        res.status(200).json({ message: "Record deleted successfully" });
    } catch (error) {
        console.error("Error in DELETE /api/performance/:id:", error.message);
        res.status(500).json({ message: "Failed to delete performance record", error: error.message });
    }
});

module.exports = router;