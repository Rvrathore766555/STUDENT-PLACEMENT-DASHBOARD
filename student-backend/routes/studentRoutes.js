const express = require("express");
const router = express.Router();
const Student = require("../models/Student");

// POST route to save student details
router.post("/", async (req, res) => {
  try {
    const { name, email, phone, startYear, endYear } = req.body;

    const student = new Student({
      name,
      email,
      phone,
      startYear,
      endYear,
    });

    await student.save();
    res.status(201).json({ message: "Student details saved successfully" });
  } catch (error) {
    console.error("Error in POST /api/students:", error.message);
    res.status(500).json({ message: "Failed to save student details", error: error.message });
  }
});

// GET route to fetch students (with optional name filter)
router.get("/", async (req, res) => {
  try {
    const { name } = req.query;
    const query = {};
    if (name) query.name = { $regex: name, $options: "i" }; // Case-insensitive search

    const students = await Student.find(query);
    res.status(200).json(students);
  } catch (error) {
    console.error("Error in GET /api/students:", error.message);
    res.status(500).json({ message: "Failed to fetch students" });
  }
});

module.exports = router;