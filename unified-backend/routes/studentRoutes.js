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
const { restrictTo } = require("../middleware/authMiddleware");

router.get("/", restrictTo("StudentDetail:View"), getAllStudents);
router.get("/:id", restrictTo("StudentDetail:View"), getStudentById);
router.post("/", restrictTo("StudentDetail:Create"), createStudent);
router.put("/:id", restrictTo("StudentDetail:Update"), updateStudent);
router.patch("/:id", restrictTo("StudentDetail:Update"), updateStudent);
router.delete("/:id", restrictTo("StudentDetail:Delete"), deleteStudent);
router.put("/complete/:id", restrictTo("StudentDetail:Update"), markAsComplete);

module.exports = router;