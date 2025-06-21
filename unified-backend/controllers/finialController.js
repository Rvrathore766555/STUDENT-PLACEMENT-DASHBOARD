const Finial = require("../models/final");
const Placement = require("../models/Placement");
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
        sanitized[key] = sanitizeInput(obj[key]);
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
  const numYear = parseInt(year, 10);
  return numYear >= 2000 && numYear <= 2030;
};

const validateSkills = (skills) => {
  return Array.isArray(skills) && skills.every(skill => /^[A-Za-z\s.]{1,50}$/.test(skill));
};

const validateDateFormat = (date) => {
  return /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/.test(date);
};

const validateFinalDateFormat = (date) => {
  return /^(0[1-9]|[12][0-9]|3[01])-(0[1-9]|1[0-2])-[0-9]{4}$/.test(date);
};

const validateTimeFormat = (time) => {
  return /^([1-9]|1[0-2]):[0-5][0-9] (AM|PM)$/.test(time);
};

const validateCompany = (company) => {
  return ['ASD Academy', 'ASD Cyber Security'].includes(company);
};

const validateBatchName = (batchName) => {
  return ['1-Year Diploma', 'Specialization'].includes(batchName);
};

// Get finial by ID
exports.getFinialById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            console.warn(`Invalid finial ID: ${id}`);
            return res.status(400).json({
                success: false,
                error: "Invalid finial ID format",
            });
        }

        const finial = await Finial.findById(id);
        if (!finial) {
            console.warn(`Finial not found with ID: ${id}`);
            return res.status(404).json({
                success: false,
                error: `Finial not found for ID: ${id}`,
            });
        }

        res.status(200).json({
            success: true,
            data: finial,
        });
    } catch (error) {
        console.error("Error in getFinialById:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to fetch finial: ${error.message}`,
        });
    }
};

// Get all finial records
exports.getAllFinials = async (req, res, next) => {
    try {
        const { name } = req.query;
        let query = {};
        if (name) {
            query.name = new RegExp(name, "i");
        }
        const finials = await Finial.find(query).sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: finials.length,
            data: finials,
        });
    } catch (error) {
        console.error("Error in getAllFinials:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to fetch finial records: ${error.message}`,
        });
    }
};

// Create a new finial record
exports.createFinial = [
  // Validation middleware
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
    .custom((endYear, { req }) => parseInt(endYear, 10) > parseInt(req.body.startYear, 10))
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
        return true;
      }
      const [endDay, endMonth, endYear] = endDate.split('/').map(Number);
      const [startDay, startMonth, startYear] = req.body.internshipstartdate.split('/').map(Number);
      const endDateObj = new Date(endYear, endMonth - 1, endDay);
      const startDateObj = new Date(startYear, startMonth - 1, startDay);
      const diffInMs = endDateObj - startDateObj;
      const oneDayInMs = 24 * 60 * 60 * 1000;
      return diffInMs >= oneDayInMs;
    }).withMessage('End date must be at least 1 day after the start date'),
  body('internshipCompletionDate')
    .notEmpty().withMessage('Internship completion date is required')
    .custom(validateDateFormat).withMessage('Completion date must be in DD/MM/YYYY format')
    .custom((completionDate, { req }) => {
      if (!req.body.internshipstartdate || !validateDateFormat(req.body.internshipstartdate)) {
        return true;
      }
      const [compDay, compMonth, compYear] = completionDate.split('/').map(Number);
      const [startDay, startMonth, startYear] = req.body.internshipstartdate.split('/').map(Number);
      const completionDateObj = new Date(compYear, compMonth - 1, compDay);
      const startDateObj = new Date(startYear, startMonth - 1, startDay);
      return completionDateObj >= startDateObj;
    }).withMessage('Completion date must be on or after start date'),
  body('performance')
    .notEmpty().withMessage('Performance rating is required')
    .isIn(['Good', 'Excellent']).withMessage('Performance rating must be Good or Excellent'),
  body('projectsDone')
    .notEmpty().withMessage('Projects done is required')
    .isInt({ min: 0, max: 50 }).withMessage('Projects done must be an integer between 0 and 50'),
  body('callResponse')
    .notEmpty().withMessage('Call response is required')
    .isIn(['Positive', 'Negative', 'Not Picked', 'Not Interested']).withMessage('Call response must be one of: Positive, Negative, Not Picked, Not Interested'),
  body('batchname')
    .trim()
    .notEmpty().withMessage('Batch name is required')
    .isLength({ min: 1, max: 30 }).withMessage('Batch name must be 1-30 characters long')
    .custom(validateBatchName).withMessage('Batch name must be one of: 1-Year Diploma, Specialization'),
  body('company')
    .trim()
    .notEmpty().withMessage('Company is required')
    .isLength({ min: 3, max: 30 }).withMessage('Company must be 3-30 characters long')
    .matches(/^[A-Za-z\s]+$/).withMessage('Company can only contain letters and spaces')
    .custom(validateCompany).withMessage('Company must be one of: ASD Academy, ASD Cyber Security'),
  body('interviewCount')
    .notEmpty().withMessage('Interview count is required')
    .isInt({ min: 0 }).withMessage('Interview count must be a non-negative integer'),
  body('date')
    .optional()
    .custom(validateFinalDateFormat).withMessage('Date must be in DD-MM-YYYY format'),
  body('time')
    .optional()
    .custom(validateTimeFormat).withMessage('Time must be in HH:MM AM/PM format'),

  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { name, email, phoneNo } = req.body;
      const placement = await Placement.findOne({ name, email, phoneNo });
      if (!placement) {
        return res.status(404).json({
          success: false,
          error: "Placement record not found",
        });
      }

      const sanitizedData = sanitizeObject({
        name: req.body.name,
        email: req.body.email,
        phoneNo: req.body.phoneNo,
        batch: parseInt(req.body.batch, 10),
        startYear: parseInt(req.body.startYear, 10),
        endYear: parseInt(req.body.endYear, 10),
        courseName: req.body.courseName,
        skills: req.body.skills,
        resume: req.body.resume,
        hrRound: req.body.hrRound,
        techRound: req.body.techRound,
        alignedInternship: req.body.alignedInternship,
        companyName: req.body.companyName,
        domain: req.body.domain,
        hrContact: req.body.hrContact || null,
        internshipstartdate: req.body.internshipstartdate,
        internshipenddate: req.body.internshipenddate,
        internshipCompletionDate: req.body.internshipCompletionDate,
        performance: req.body.performance,
        projectsDone: parseInt(req.body.projectsDone, 10),
        callResponse: req.body.callResponse,
        batchname: req.body.batchname,
        company: req.body.company,
        interviewCount: parseInt(req.body.interviewCount, 10),
        date: req.body.date,
        time: req.body.time,
      });

      const finial = await Finial.create(sanitizedData);
      res.status(201).json({
        success: true,
        data: finial,
      });
    } catch (error) {
      console.error("Error in createFinial:", error.message, error.stack);
      res.status(500).json({
        success: false,
        error: `Failed to create finial record: ${error.message}`,
      });
    }
  },
];

// Delete a single finial record by ID
exports.deleteFinial = async (req, res, next) => {
    try {
        const finialId = req.params.id;
        if (!finialId.match(/^[0-9a-fA-F]{24}$/)) {
            console.warn(`Invalid finial ID: ${finialId}`);
            return res.status(400).json({
                success: false,
                error: "Invalid finial ID format",
            });
        }

        const finial = await Finial.findByIdAndDelete(finialId);
        if (!finial) {
            return res.status(404).json({
                success: false,
                error: "Finial record not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Finial record deleted successfully",
            data: {},
        });
    } catch (error) {
        console.error("Error in deleteFinial:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to delete finial record: ${error.message}`,
        });
    }
};

// Bulk delete finial records by IDs
exports.bulkDeleteFinials = async (req, res, next) => {
    try {
        const { ids } = req.body;

        if (!Array.isArray(ids) || ids.length === 0) {
            return res.status(400).json({
                success: false,
                error: "Invalid or empty IDs array",
            });
        }

        const result = await Finial.deleteMany({ _id: { $in: ids } });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                success: false,
                error: "No finial records found to delete",
            });
        }

        res.status(200).json({
            success: true,
            message: `${result.deletedCount} finial records deleted successfully`,
        });
    } catch (error) {
        console.error("Error in bulkDeleteFinials:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to bulk delete finial records: ${error.message}`,
        });
    }
};

// Update a single finial record by ID (PUT)
exports.updateFinial = [
  // Validation middleware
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
    .custom((endYear, { req }) => parseInt(endYear, 10) > parseInt(req.body.startYear, 10))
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
        return true;
      }
      const [endDay, endMonth, endYear] = endDate.split('/').map(Number);
      const [startDay, startMonth, startYear] = req.body.internshipstartdate.split('/').map(Number);
      const endDateObj = new Date(endYear, endMonth - 1, endDay);
      const startDateObj = new Date(startYear, startMonth - 1, startDay);
      const diffInMs = endDateObj - startDateObj;
      const oneDayInMs = 24 * 60 * 60 * 1000;
      return diffInMs >= oneDayInMs;
    }).withMessage('End date must be at least 1 day after the start date'),
  body('internshipCompletionDate')
    .notEmpty().withMessage('Internship completion date is required')
    .custom(validateDateFormat).withMessage('Completion date must be in DD/MM/YYYY format')
    .custom((completionDate, { req }) => {
      if (!req.body.internshipstartdate || !validateDateFormat(req.body.internshipstartdate)) {
        return true;
      }
      const [compDay, compMonth, compYear] = completionDate.split('/').map(Number);
      const [startDay, startMonth, startYear] = req.body.internshipstartdate.split('/').map(Number);
      const completionDateObj = new Date(compYear, compMonth - 1, compDay);
      const startDateObj = new Date(startYear, startMonth - 1, startDay);
      return completionDateObj >= startDateObj;
    }).withMessage('Completion date must be on or after start date'),
  body('performance')
    .notEmpty().withMessage('Performance rating is required')
    .isIn(['Good', 'Excellent']).withMessage('Performance rating must be Good or Excellent'),
  body('projectsDone')
    .notEmpty().withMessage('Projects done is required')
    .isInt({ min: 0, max: 50 }).withMessage('Projects done must be an integer between 0 and 50'),
  body('callResponse')
    .notEmpty().withMessage('Call response is required')
    .isIn(['Positive', 'Negative', 'Not Picked', 'Not Interested']).withMessage('Call response must be one of: Positive, Negative, Not Picked, Not Interested'),
  body('batchname')
    .trim()
    .notEmpty().withMessage('Batch name is required')
    .isLength({ min: 1, max: 30 }).withMessage('Batch name must be 1-30 characters long')
    .custom(validateBatchName).withMessage('Batch name must be one of: 1-Year Diploma, Specialization'),
  body('company')
    .trim()
    .notEmpty().withMessage('Company is required')
    .isLength({ min: 3, max: 30 }).withMessage('Company must be 3-30 characters long')
    .matches(/^[A-Za-z\s]+$/).withMessage('Company can only contain letters and spaces')
    .custom(validateCompany).withMessage('Company must be one of: ASD Academy, ASD Cyber Security'),
  body('interviewCount')
    .notEmpty().withMessage('Interview count is required')
    .isInt({ min: 0 }).withMessage('Interview count must be a non-negative integer'),
  body('date')
    .optional()
    .custom(validateFinalDateFormat).withMessage('Date must be in DD-MM-YYYY format'),
  body('time')
    .optional()
    .custom(validateTimeFormat).withMessage('Time must be in HH:MM AM/PM format'),

  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { name, email, phoneNo } = req.body;
      const placement = await Placement.findOne({ name, email, phoneNo });
      if (!placement) {
        return res.status(404).json({
          success: false,
          error: "Placement record not found",
        });
      }

      const sanitizedData = sanitizeObject({
        name: req.body.name,
        email: req.body.email,
        phoneNo: req.body.phoneNo,
        batch: parseInt(req.body.batch, 10),
        startYear: parseInt(req.body.startYear, 10),
        endYear: parseInt(req.body.endYear, 10),
        courseName: req.body.courseName,
        skills: req.body.skills,
        resume: req.body.resume,
        hrRound: req.body.hrRound,
        techRound: req.body.techRound,
        alignedInternship: req.body.alignedInternship,
        companyName: req.body.companyName,
        domain: req.body.domain,
        hrContact: req.body.hrContact || null,
        internshipstartdate: req.body.internshipstartdate,
        internshipenddate: req.body.internshipenddate,
        internshipCompletionDate: req.body.internshipCompletionDate,
        performance: req.body.performance,
        projectsDone: parseInt(req.body.projectsDone, 10),
        callResponse: req.body.callResponse,
        batchname: req.body.batchname,
        company: req.body.company,
        interviewCount: parseInt(req.body.interviewCount, 10),
        date: req.body.date,
        time: req.body.time,
      });

      const finial = await Finial.create(sanitizedData);
      res.status(201).json({
        success: true,
        data: finial,
      });
    } catch (error) {
      console.error("Error in createFinial:", error.message, error.stack);
      res.status(500).json({
        success: false,
        error: `Failed to create finial record: ${error.message}`,
      });
    }
  },
];

// Delete a single finial record by ID
exports.deleteFinial = async (req, res, next) => {
    try {
        const finialId = req.params.id;
        if (!finialId.match(/^[0-9a-fA-F]{24}$/)) {
            console.warn(`Invalid finial ID: ${finialId}`);
            return res.status(400).json({
                success: false,
                error: "Invalid finial ID format",
            });
        }

        const finial = await Finial.findByIdAndDelete(finialId);
        if (!finial) {
            return res.status(404).json({
                success: false,
                error: "Finial record not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Finial record deleted successfully",
            data: {},
        });
    } catch (error) {
        console.error("Error in deleteFinial:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to delete finial record: ${error.message}`,
        });
    }
};

// Bulk delete finial records by IDs
exports.bulkDeleteFinials = async (req, res, next) => {
    try {
        const { ids } = req.body;

        if (!Array.isArray(ids) || ids.length === 0) {
            return res.status(400).json({
                success: false,
                error: "Invalid or empty IDs array",
            });
        }

        const result = await Finial.deleteMany({ _id: { $in: ids } });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                success: false,
                error: "No finial records found to delete",
            });
        }

        res.status(200).json({
            success: true,
            message: `${result.deletedCount} finial records deleted successfully`,
        });
    } catch (error) {
        console.error("Error in bulkDeleteFinials:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to bulk delete finial records: ${error.message}`,
        });
    }
};

// Update a single finial record by ID (PUT)
exports.updateFinial = [
  // Validation middleware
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
    .custom((endYear, { req }) => parseInt(endYear, 10) > parseInt(req.body.startYear, 10))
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
        return true;
      }
      const [endDay, endMonth, endYear] = endDate.split('/').map(Number);
      const [startDay, startMonth, startYear] = req.body.internshipstartdate.split('/').map(Number);
      const endDateObj = new Date(endYear, endMonth - 1, endDay);
      const startDateObj = new Date(startYear, startMonth - 1, startDay);
      const diffInMs = endDateObj - startDateObj;
      const oneDayInMs = 24 * 60 * 60 * 1000;
      return diffInMs >= oneDayInMs;
    }).withMessage('End date must be at least 1 day after the start date'),
  body('internshipCompletionDate')
    .notEmpty().withMessage('Internship completion date is required')
    .custom(validateDateFormat).withMessage('Completion date must be in DD/MM/YYYY format')
    .custom((completionDate, { req }) => {
      if (!req.body.internshipstartdate || !validateDateFormat(req.body.internshipstartdate)) {
        return true;
      }
      const [compDay, compMonth, compYear] = completionDate.split('/').map(Number);
      const [startDay, startMonth, startYear] = req.body.internshipstartdate.split('/').map(Number);
      const completionDateObj = new Date(compYear, compMonth - 1, compDay);
      const startDateObj = new Date(startYear, startMonth - 1, startDay);
      return completionDateObj >= startDateObj;
    }).withMessage('Completion date must be on or after start date'),
  body('performance')
    .notEmpty().withMessage('Performance rating is required')
    .isIn(['Good', 'Excellent']).withMessage('Performance rating must be Good or Excellent'),
  body('projectsDone')
    .notEmpty().withMessage('Projects done is required')
    .isInt({ min: 0, max: 50 }).withMessage('Projects done must be an integer between 0 and 50'),
  body('callResponse')
    .notEmpty().withMessage('Call response is required')
    .isIn(['Positive', 'Negative', 'Not Picked', 'Not Interested']).withMessage('Call response must be one of: Positive, Negative, Not Picked, Not Interested'),
  body('batchname')
    .trim()
    .notEmpty().withMessage('Batch name is required')
    .isLength({ min: 1, max: 30 }).withMessage('Batch name must be 1-30 characters long')
    .custom(validateBatchName).withMessage('Batch name must be one of: 1-Year Diploma, Specialization'),
  body('company')
    .trim()
    .notEmpty().withMessage('Company is required')
    .isLength({ min: 3, max: 30 }).withMessage('Company must be 3-30 characters long')
    .matches(/^[A-Za-z\s]+$/).withMessage('Company can only contain letters and spaces')
    .custom(validateCompany).withMessage('Company must be one of: ASD Academy, ASD Cyber Security'),
  body('interviewCount')
    .notEmpty().withMessage('Interview count is required')
    .isInt({ min: 0 }).withMessage('Interview count must be a non-negative integer'),

  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { id } = req.params;
      if (!id.match(/^[0-9a-fA-F]{24}$/)) {
        console.warn(`Invalid finial ID: ${id}`);
        return res.status(400).json({
          success: false,
          error: "Invalid finial ID format",
        });
      }

      const sanitizedData = sanitizeObject({
        name: req.body.name,
        email: req.body.email,
        phoneNo: req.body.phoneNo,
        batch: parseInt(req.body.batch, 10),
        startYear: parseInt(req.body.startYear, 10),
        endYear: parseInt(req.body.endYear, 10),
        courseName: req.body.courseName,
        skills: req.body.skills,
        resume: req.body.resume,
        hrRound: req.body.hrRound,
        techRound: req.body.techRound,
        alignedInternship: req.body.alignedInternship,
        companyName: req.body.companyName,
        domain: req.body.domain,
        hrContact: req.body.hrContact || null,
        internshipstartdate: req.body.internshipstartdate,
        internshipenddate: req.body.internshipenddate,
        internshipCompletionDate: req.body.internshipCompletionDate,
        performance: req.body.performance,
        projectsDone: parseInt(req.body.projectsDone, 10),
        callResponse: req.body.callResponse,
        batchname: req.body.batchname,
        company: req.body.company,
        interviewCount: parseInt(req.body.interviewCount, 10)
      });

      const finial = await Finial.findByIdAndUpdate(id, sanitizedData, {
        new: true,
        runValidators: true,
      });

      if (!finial) {
        return res.status(404).json({
          success: false,
          error: "Finial record not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Finial record updated successfully",
        data: finial,
      });
    } catch (error) {
      console.error("Error in updateFinial:", error.message, error.stack);
      res.status(500).json({
        success: false,
        error: `Failed to update finial record: ${error.message}`,
      });
    }
  }
];

// Patch a finial record by ID (PATCH)
exports.patchFinial = async (req, res, next) => {
    try {
        const { id } = req.params;
        console.log(`Patching finial for ID: ${id}`);
        console.log("Request body:", req.body);

        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            console.warn(`Invalid finial ID: ${id}`);
            return res.status(400).json({
                success: false,
                error: "Invalid finial ID format",
            });
        }

        const updates = {};
        if (req.body.performance) {
            const validPerformances = ["Good", "Excellent"];
            if (!validPerformances.includes(req.body.performance)) {
                console.warn(`Invalid performance rating: ${req.body.performance}`);
                return res.status(400).json({
                    success: false,
                    error: "Performance rating must be Good or Excellent",
                });
            }
            updates.performance = req.body.performance;
        }

        if (req.body.projectsDone !== undefined) {
            const projectsDone = parseInt(req.body.projectsDone, 10);
            if (!Number.isInteger(projectsDone) || projectsDone < 0 || projectsDone > 50) {
                console.warn(`Invalid projectsDone value: ${projectsDone}`);
                return res.status(400).json({
                    success: false,
                    error: "Projects done must be an integer between 0 and 50",
                });
            }
            updates.projectsDone = projectsDone;
        }

        if (req.body.callResponse) {
            const validCallResponses = ["Positive", "Negative", "Not Picked", "Not Interested"];
            if (!validCallResponses.includes(req.body.callResponse)) {
                console.warn(`Invalid callResponse value: ${req.body.callResponse}`);
                return res.status(400).json({
                    success: false,
                    error: "Call response must be one of: Positive, Negative, Not Picked, Not Interested",
                });
            }
            updates.callResponse = req.body.callResponse;
        }

        if (req.body.batchname) {
            if (!validateBatchName(req.body.batchname) || req.body.batchname.length < 1 || req.body.batchname.length > 30) {
                console.warn(`Invalid batchname value: ${req.body.batchname}`);
                return res.status(400).json({
                    success: false,
                    error: "Batch name must be 1-30 characters long and one of: 1-Year Diploma, Specialization",
                });
            }
            updates.batchname = req.body.batchname;
        }

        if (req.body.company) {
            if (!validateCompany(req.body.company) || req.body.company.length < 3 || req.body.company.length > 30 || !/^[A-Za-z\s]+$/.test(req.body.company)) {
                console.warn(`Invalid company value: ${req.body.company}`);
                return res.status(400).json({
                    success: false,
                    error: "Company must be 3-30 characters long, contain only letters and spaces, and be one of: ASD Academy, ASD Cyber Security",
                });
            }
            updates.company = req.body.company;
        }

        if (req.body.interviewCount !== undefined) {
            const interviewCount = parseInt(req.body.interviewCount, 10);
            if (!Number.isInteger(interviewCount) || interviewCount < 0) {
                console.warn(`Invalid interviewCount value: ${interviewCount}`);
                return res.status(400).json({
                    success: false,
                    error: "Interview count must be a non-negative integer",
                });
            }
            updates.interviewCount = interviewCount;
        }

        if (Object.keys(updates).length === 0) {
            console.warn("Patch finial: No valid fields to update");
            return res.status(400).json({
                success: false,
                error: "No valid fields to update",
            });
        }

        const updatedFinial = await Finial.findByIdAndUpdate(
            id, updates, { new: true, runValidators: true }
        );

        if (!updatedFinial) {
            console.warn(`Finial not found with ID: ${id}`);
            return res.status(400).json({
                success: false,
                error: `Finial not found for ID: ${id}`,
            });
        }

        console.log(`Finial patched with ID: ${updatedFinial._id}`);
        res.status(200).json({
            success: true,
            message: "Finial record patched successfully",
            data: updatedFinial,
        });
    } catch (error) {
        console.error(`Error patching finial: ${error.message}`, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to patch finial record: ${error.message}`,
        });
    }
};