const express = require("express");
const router = express.Router();
const Student = require("../models/Student");

router.post("/", async (req, res) => {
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

    console.log("Incoming request body:", req.body);

    if (!name || !email || !phone || startYear === undefined || endYear === undefined) {
      return res.status(400).json({ message: "Name, email, phone, start year, and end year are required." });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format." });
    }

    const phoneString = phone.toString().trim();
    if (!/^\d{10}$/.test(phoneString)) {
      return res.status(400).json({ message: "Phone number must be exactly 10 digits." });
    }

    const startYearNum = parseInt(startYear, 10);
    const endYearNum = parseInt(endYear, 10);

    if (isNaN(startYearNum) || isNaN(endYearNum)) {
      return res.status(400).json({ message: "Start Year and End Year must be valid numbers." });
    }

    if (startYearNum < 2000 || startYearNum > 2025) {
      return res.status(400).json({ message: "Start Year must be between 2000 and 2025." });
    }

    if (endYearNum < 2000 || endYearNum > 2025) {
      return res.status(400).json({ message: "End Year must be between 2000 and 2025." });
    }

    if (endYearNum <= startYearNum) {
      return res.status(400).json({ message: "End Year must be greater than Start Year." });
    }

    if (skills && !Array.isArray(skills)) {
      return res.status(400).json({ message: "Skills must be an array of strings." });
    }

    const newStudent = new Student({
      name: name.trim(),
      email: email.trim(),
      phone: phoneString,
      startYear: startYearNum,
      endYear: endYearNum,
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

    const savedStudent = await newStudent.save();
    console.log("Saved student:", savedStudent);
    res.status(201).json(savedStudent);
  } catch (error) {
    console.error("Error in POST /api/students:", error);
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message).join(", ");
      return res.status(400).json({ message: `Validation failed: ${errors}` });
    }
    if (error.code === 11000) {
      return res.status(400).json({ message: "Email already exists." });
    }
    res.status(500).json({ message: "Server error while saving student.", error: error.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const { name } = req.query;
    const query = {};
    if (name) query.name = { $regex: name, $options: "i" };

    const students = await Student.find(query);
    res.status(200).json(students);
  } catch (error) {
    console.error("Error in GET /api/students:", error.message);
    res.status(500).json({ message: "Failed to fetch students", error: error.message });
  }
});

module.exports = router;