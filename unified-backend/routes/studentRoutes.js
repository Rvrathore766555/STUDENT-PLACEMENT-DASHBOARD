// routes/studentRoutes.js
const express = require("express");
const router = express.Router();
const {
    getAllStudents,
    createStudent,
    updateStudent,
    deleteStudent,
    markAsComplete,
} = require("../controllers/studentController");

router.get("/", getAllStudents);
router.post("/", createStudent);
router.patch("/:id", updateStudent);
router.delete("/:id", deleteStudent);
router.put("/complete/:id", markAsComplete); // Yeh line fix kiya

module.exports = router;