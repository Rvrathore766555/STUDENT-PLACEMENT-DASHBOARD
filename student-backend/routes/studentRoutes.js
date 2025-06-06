const express = require("express");
const router = express.Router();
const Student = require("../models/Student");

router.post("/", async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      internshipstartdate,
      internshipenddate,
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

    if (!name || !email || !phone || !internshipstartdate || !internshipenddate) {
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

    // Validate startYear and endYear format (DD/MM/YYYY)
    const dateRegex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/;
    if (!dateRegex.test(internshipstartdate)) {
      return res.status(400).json({ message: "Start date must be in DD/MM/YYYY format." });
    }
    if (!dateRegex.test(internshipenddate)) {
      return res.status(400).json({ message: "End date must be in DD/MM/YYYY format." });
    }

    // Validate that endYear is greater than startYear
    const [startDay, startMonth, startYearNum] = internshipstartdate.split("/").map(Number);
    const [endDay, endMonth, endYearNum] = internshipenddate.split("/").map(Number);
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

    const newStudent = new Student({
      name: name.trim(),
      email: email.trim(),
      phone: phoneString,
      internshipstartdate: internshipstartdate.trim(),
      internshipenddate: internshipenddate.trim(),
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

router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { internshipCompletionDate } = req.body;

    if (!internshipCompletionDate) {
      return res.status(400).json({ message: "Internship completion date is required." });
    }

    const dateRegex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/;
    if (!dateRegex.test(internshipCompletionDate)) {
      return res.status(400).json({ message: "Internship completion date must be in DD/MM/YYYY format." });
    }

    const [day, month, year] = internshipCompletionDate.split("/").map(Number);
    const completionDate = new Date(year, month - 1, day);

    if (isNaN(completionDate)) {
      return res.status(400).json({ message: "Invalid internship completion date format." });
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      { internshipCompletionDate },
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ message: "Student not found." });
    }

    console.log("Updated student:", updatedStudent);
    res.status(200).json(updatedStudent);
  } catch (error) {
    console.error("Error in PATCH /api/students/:id:", error);
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message).join(", ");
      return res.status(400).json({ message: `Validation failed: ${errors}` });
    }
    res.status(500).json({ message: "Server error while updating student.", error: error.message });
  }
});

module.exports = router;