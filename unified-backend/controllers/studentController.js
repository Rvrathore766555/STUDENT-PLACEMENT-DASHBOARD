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
        res.status(500).json({
            success: false,
            error: "Failed to fetch students",
        });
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
        res.status(400).json({
            success: false,
            error: error.message || "Failed to create student",
        });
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
        res.status(400).json({
            success: false,
            error: error.message || "Failed to update student",
        });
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
        res.status(500).json({
            success: false,
            error: "Failed to delete student",
        });
    }
};

exports.markAsComplete = async(req, res, next) => {
    try {
        const { id } = req.params;
        let { internshipCompletionDate } = req.body;
        console.log(`Marking student as complete for ID: ${id} with completion date: ${internshipCompletionDate}`);

        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            console.warn(`Invalid student ID: ${id}`);
            return res.status(400).json({
                success: false,
                error: "Invalid student ID format",
            });
        }

        const student = await Student.findById(id);
        if (!student) {
            console.warn(`Student not found with ID: ${id}`);
            return res.status(404).json({
                success: false,
                error: "Student not found",
            });
        }
        if (student.isCompleted) {
            console.warn(`Student already marked as complete: ${id}`);
            return res.status(400).json({
                success: false,
                error: "Student already marked as complete",
            });
        }

        // Validate and parse internshipstartdate
        const [startDay, startMonth, startYear] = student.internshipstartdate.split("/").map(Number);
        const startDate = new Date(startYear, startMonth - 1, startDay);
        if (isNaN(startDate)) {
            return res.status(400).json({
                success: false,
                error: "Invalid internship start date format",
            });
        }

        // Validate internshipCompletionDate
        if (!internshipCompletionDate || !/^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/.test(internshipCompletionDate)) {
            const today = new Date();
            internshipCompletionDate = `${String(today.getDate()).padStart(2, "0")}/${String(today.getMonth() + 1).padStart(2, "0")}/${today.getFullYear()}`;
        }

        // Parse completion date
        const [compDay, compMonth, compYear] = internshipCompletionDate.split("/").map(Number);
        const compDate = new Date(compYear, compMonth - 1, compDay);
        if (isNaN(compDate)) {
            return res.status(400).json({
                success: false,
                error: "Invalid internship completion date format",
            });
        }

        // Ensure completion date is not before start date
        if (compDate < startDate) {
            console.log(`Completion date ${internshipCompletionDate} is before start date ${student.internshipstartdate}. Setting to start date.`);
            internshipCompletionDate = student.internshipstartdate;
        }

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
            internshipCompletionDate: internshipCompletionDate,
            performance: undefined,
            projectsDone: undefined,
        };

        console.log("Creating performance record:", performanceData);
        const performance = await Performance.create(performanceData);
        if (!performance) {
            throw new Error("Failed to create performance record");
        }

        student.isCompleted = true;
        student.internshipCompletionDate = internshipCompletionDate;
        console.log(`Saving student: ${id}`);
        await student.save();

        console.log(`Student marked as complete: ${id}`);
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