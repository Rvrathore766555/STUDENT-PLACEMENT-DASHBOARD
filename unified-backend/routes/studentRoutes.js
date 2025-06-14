// routes/studentRoutes.js
const express = require("express");
const router = express.Router();
const {
    getAllStudents,
    getStudentById,
    createStudent,
    updateStudent,
    deleteStudent,
    markAsComplete,
} = require("../controllers/studentController");

router.get("/", getAllStudents);
router.get("/:id", getStudentById);
router.post("/", createStudent);
router.put("/:id", updateStudent);
router.patch("/:id", updateStudent);
router.delete("/:id", deleteStudent);
router.put("/complete/:id", markAsComplete);

module.exports = router;