const Student = require("../models/Student");
const Performance = require("../models/Performance");

exports.getAllStudents = async(req, res, next) => {
    try {
        const students = await Student.find();
        res.status(200).json({
            success: true,
            count: students.length,
            data: students,
        });
    } catch (error) {
        console.error("Error in getAllStudents:", error.message, error.stack);
        next(error);
    }
};

exports.createStudent = async(req, res, next) => {
    try {
        const student = await Student.create(req.body);
        res.status(201).json({
            success: true,
            data: student,
        });
    } catch (error) {
        console.error("Error in createStudent:", error.message, error.stack);
        next(error);
    }
};

exports.updateStudent = async(req, res, next) => {
    try {
        const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!student) {
            return res.status(404).json({
                success: false,
                error: "Student not found",
            });
        }
        res.status(200).json({
            success: true,
            data: student,
        });
    } catch (error) {
        console.error("Error in updateStudent:", error.message, error.stack);
        next(error);
    }
};

exports.deleteStudent = async(req, res, next) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) {
            return res.status(404).json({
                success: false,
                error: "Student not found",
            });
        }
        res.status(200).json({
            success: true,
            data: {},
        });
    } catch (error) {
        console.error("Error in deleteStudent:", error.message, error.stack);
        next(error);
    }
};

exports.markAsComplete = async(req, res, next) => {
    try {
        const { id } = req.params;
        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                success: false,
                error: "Invalid student ID format",
            });
        }

        const student = await Student.findById(id);
        if (!student) {
            return res.status(404).json({
                success: false,
                error: "Student not found",
            });
        }
        if (student.isCompleted) {
            return res.status(400).json({
                success: false,
                error: "Student already marked as complete",
            });
        }

        const today = new Date();
        const formattedToday = `${String(today.getDate()).padStart(2, "0")}/${String(today.getMonth() + 1).padStart(2, "0")}/${today.getFullYear()}`;

        const performanceData = {
            studentId: student._id,
            name: student.name || "",
            email: student.email || "",
            phoneNo: student.phoneNo || "",
            batch: student.batch || 0,
            startYear: student.startYear || 0,
            endYear: student.endYear || 0,
            courseName: student.courseName || "",
            skills: Array.isArray(student.skills) ? student.skills : [],
            resume: student.resume || "",
            hrRound: student.hrRound || "",
            techRound: student.techRound || "",
            alignedInternship: student.alignedInternship || "",
            companyName: student.companyName || "",
            domain: student.domain || "",
            hrContact: student.hrContact || "",
            internshipstartdate: student.internshipstartdate || "",
            internshipenddate: student.internshipenddate || "",
            internshipCompletionDate: formattedToday,
            performance: "Average",
            projectsDone: 0,
        };

        // Create performance record
        const performance = await Performance.create(performanceData);
        if (!performance) {
            throw new Error("Failed to create performance record");
        }

        // Update student
        student.isCompleted = true;
        student.internshipCompletionDate = formattedToday;
        await student.save();

        res.status(200).json({
            success: true,
            message: "Data added in performance!",
            data: student,
        });
    } catch (error) {
        console.error("Error in markAsComplete:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to mark internship as complete: ${error.message}`,
        });
    }
};