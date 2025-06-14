const Student = require("../models/Student");
const Performance = require("../models/Performance");
const { body, validationResult } = require('express-validator');
const sanitizeHtml = require('sanitize-html');

// Sanitize input to prevent XSS
const sanitizeInput = (input) => {
  if (typeof input === 'string') {
    return sanitizeHtml(input.trim(), {
      allowedTags: [],
      allowedAttributes: {},
    });
  }
  return input;
};

// Sanitize object fields
const sanitizeObject = (obj) => {
  const sanitized = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      if (Array.isArray(obj[key])) {
        sanitized[key] = obj[key].map(item => sanitizeInput(item));
      } else {
        sanitized[key] = key === 'startYear' || key === 'endYear' || key === 'batch' ? Number(obj[key]) : sanitizeInput(obj[key]);
      }
    }
  }
  return sanitized;
};

// Custom validators
const validatePhoneNumber = (phoneNo) => {
  return /^[6-9]\d{9}$/.test(phoneNo);
};

const validateYear = (year) => {
  const numYear = Number(year);
  return numYear >= 2000 && numYear <= 2030;
};

const validateSkills = (skills) => {
  return Array.isArray(skills) && skills.every(skill => /^[A-Za-z\s.]{1,50}$/.test(skill));
};

const validateDateFormat = (date) => {
  return /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/.test(date);
};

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

exports.getStudentById = async (req, res, next) => {
    try {
        const student = await Student.findById(req.params.id);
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
        console.error("Error in getStudentById:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: "Server error",
        });
    }
};

exports.createStudent = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 3, max: 30 }).withMessage('Name must be 3-30 characters long')
    .matches(/^[A-Za-z\s]+$/).withMessage('Name can only contain letters and spaces'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format'),
  body('phoneNo')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .custom(validatePhoneNumber).withMessage('Phone number must be a valid 10-digit Indian number starting with 6-9'),
  body('batch')
    .notEmpty().withMessage('Batch year is required')
    .custom(validateYear).withMessage('Batch year must be between 2000 and 2030'),
  body('startYear')
    .notEmpty().withMessage('Start year is required')
    .custom(validateYear).withMessage('Start year must be between 2000 and 2030'),
  body('endYear')
    .notEmpty().withMessage('End year is required')
    .custom(validateYear).withMessage('End year must be between 2000 and 2030')
    .custom((endYear, { req }) => Number(endYear) > Number(req.body.startYear))
    .withMessage('End year must be after start year'),
  body('courseName')
    .trim()
    .notEmpty().withMessage('Course name is required')
    .isLength({ min: 3, max: 64 }).withMessage('Course name must be 3-64 characters long')
    .matches(/^[A-Za-z\s]+$/).withMessage('Course name can only contain letters and spaces'),
  body('skills')
    .notEmpty().withMessage('At least one skill is required')
    .custom((value) => {
      let skills;
      try {
        if (typeof value === 'string') {
          skills = JSON.parse(value);
        } else if (Array.isArray(value)) {
          skills = value;
        } else {
          throw new Error('Skills must be a JSON array or stringified JSON array');
        }
      } catch (e) {
        throw new Error('Skills must be a valid JSON array');
      }
      return validateSkills(skills);
    }).withMessage('Each skill must be 1-50 characters long and contain only letters, spaces, and dots'),
  body('resume')
    .notEmpty().withMessage('Resume is required'),
  body('hrRound')
    .notEmpty().withMessage('HR Round is required')
    .isIn(['Yes', 'No']).withMessage('HR Round must be Yes or No'),
  body('techRound')
    .notEmpty().withMessage('Technical Round is required')
    .isIn(['Yes', 'No']).withMessage('Technical Round must be Yes or No'),
  body('alignedInternship')
    .trim()
    .notEmpty().withMessage('Internship is required')
    .isLength({ min: 3, max: 64 }).withMessage('Internship must be 3-64 characters long')
    .matches(/^[A-Za-z\s]+$/).withMessage('Internship can only contain letters and spaces'),
  body('companyName')
    .trim()
    .notEmpty().withMessage('Company name is required')
    .isLength({ min: 3, max: 30 }).withMessage('Company name must be 3-30 characters long')
    .matches(/^[A-Za-z\s]+$/).withMessage('Company name can only contain letters and spaces'),
  body('domain')
    .trim()
    .notEmpty().withMessage('Domain is required')
    .isLength({ min: 3, max: 64 }).withMessage('Domain must be 3-64 characters long')
    .matches(/^[A-Za-z\s]+$/).withMessage('Domain can only contain letters and spaces'),
  body('hrContact')
    .optional({ checkFalsy: true })
    .trim()
    .custom((value) => !value || validatePhoneNumber(value))
    .withMessage('HR contact must be a valid 10-digit Indian number starting with 6-9'),
  body('internshipstartdate')
    .notEmpty().withMessage('Internship start date is required')
    .custom(validateDateFormat).withMessage('Start date must be in DD/MM/YYYY format'),
  body('internshipenddate')
    .notEmpty().withMessage('Internship end date is required')
    .custom(validateDateFormat).withMessage('End date must be in DD/MM/YYYY format')
    .custom((endDate, { req }) => {
      if (!req.body.internshipstartdate || !validateDateFormat(req.body.internshipstartdate)) {
        return true; // Skip if start date is invalid (handled by its own validator)
      }
      const [endDay, endMonth, endYear] = endDate.split('/').map(Number);
      const [startDay, startMonth, startYear] = req.body.internshipstartdate.split('/').map(Number);
      const endDateObj = new Date(endYear, endMonth - 1, endDay);
      const startDateObj = new Date(startYear, startMonth - 1, startDay);
      return endDateObj > startDateObj;
    }).withMessage('End date must be after start date'),
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const sanitizedData = sanitizeObject(req.body);
      const student = await Student.create(sanitizedData);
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
  },
];

exports.updateStudent = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 3, max: 30 }).withMessage('Name must be 3-30 characters long')
    .matches(/^[A-Za-z\s]+$/).withMessage('Name can only contain letters and spaces'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format'),
  body('phoneNo')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .custom(validatePhoneNumber).withMessage('Phone number must be a valid 10-digit Indian number starting with 6-9'),
  body('batch')
    .optional()
    .custom(validateYear).withMessage('Batch year must be between 2000 and 2030'),
  body('startYear')
    .notEmpty().withMessage('Start year is required')
    .custom(validateYear).withMessage('Start year must be between 2000 and 2030'),
  body('endYear')
    .notEmpty().withMessage('End year is required')
    .custom(validateYear).withMessage('End year must be between 2000 and 2030')
    .custom((endYear, { req }) => Number(endYear) > Number(req.body.startYear))
    .withMessage('End year must be after start year'),
  body('courseName')
    .optional()
    .trim()
    .isLength({ min: 3, max: 64 }).withMessage('Course name must be 3-64 characters long')
    .matches(/^[A-Za-z\s]+$/).withMessage('Course name can only contain letters and spaces'),
  body('skills')
    .optional()
    .custom((value) => {
      if (!value) return true;
      let skills;
      try {
        if (typeof value === 'string') {
          skills = JSON.parse(value);
        } else if (Array.isArray(value)) {
          skills = value;
        } else {
          throw new Error('Skills must be a JSON array or stringified JSON array');
        }
      } catch (e) {
        throw new Error('Skills must be a valid JSON array');
      }
      return validateSkills(skills);
    }).withMessage('Each skill must be 1-50 characters long and contain only letters, spaces, and dots'),
  body('resume')
    .optional()
    .notEmpty().withMessage('Resume is required'),
  body('hrRound')
    .optional()
    .isIn(['Yes', 'No']).withMessage('HR Round must be Yes or No'),
  body('techRound')
    .optional()
    .isIn(['Yes', 'No']).withMessage('Technical Round must be Yes or No'),
  body('alignedInternship')
    .optional()
    .trim()
    .isLength({ min: 3, max: 64 }).withMessage('Internship must be 3-64 characters long')
    .matches(/^[A-Za-z\s]+$/).withMessage('Internship can only contain letters and spaces'),
  body('companyName')
    .optional()
    .trim()
    .isLength({ min: 3, max: 30 }).withMessage('Company name must be 3-30 characters long')
    .matches(/^[A-Za-z\s]+$/).withMessage('Company name can only contain letters and spaces'),
  body('domain')
    .optional()
    .trim()
    .isLength({ min: 3, max: 64 }).withMessage('Domain must be 3-64 characters long')
    .matches(/^[A-Za-z\s]+$/).withMessage('Domain can only contain letters and spaces'),
  body('hrContact')
    .optional({ checkFalsy: true })
    .trim()
    .custom((value) => !value || validatePhoneNumber(value))
    .withMessage('HR contact must be a valid 10-digit Indian number starting with 6-9'),
  body('internshipstartdate')
    .notEmpty().withMessage('Internship start date is required')
    .custom(validateDateFormat).withMessage('Start date must be in DD/MM/YYYY format'),
  body('internshipenddate')
    .notEmpty().withMessage('Internship end date is required')
    .custom(validateDateFormat).withMessage('End date must be in DD/MM/YYYY format')
    .custom((endDate, { req }) => {
      if (!req.body.internshipstartdate || !validateDateFormat(req.body.internshipstartdate)) {
        return true; // Skip if start date is invalid (handled by its own validator)
      }
      const [endDay, endMonth, endYear] = endDate.split('/').map(Number);
      const [startDay, startMonth, startYear] = req.body.internshipstartdate.split('/').map(Number);
      const endDateObj = new Date(endYear, endMonth - 1, endDay);
      const startDateObj = new Date(startYear, startMonth - 1, startDay);
      return endDateObj > startDateObj;
    }).withMessage('End date must be after start date'),
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const sanitizedData = sanitizeObject(req.body);
      // Fetch the existing student document
      const student = await Student.findById(req.params.id);
      if (!student) {
        return res.status(404).json({
          success: false,
          error: "Student not found",
        });
      }
      // Update fields with sanitized data
      Object.assign(student, sanitizedData);
      // Save the updated document to trigger Mongoose validators
      await student.save();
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
  },
];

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

exports.markAsComplete = [
  body('internshipCompletionDate')
    .optional()
    .custom((value) => !value || validateDateFormat(value))
    .withMessage('Internship completion date must be in DD/MM/YYYY format'),
  async (req, res, next) => {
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
  },
];