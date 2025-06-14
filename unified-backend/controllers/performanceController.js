const Performance = require("../models/Performance");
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

// Get performance by ID
exports.getPerformanceById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            console.warn(`Invalid performance ID: ${id}`);
            return res.status(400).json({
                success: false,
                error: "Invalid performance ID format",
            });
        }

        const performance = await Performance.findById(id);
        if (!performance) {
            console.warn(`Performance not found with ID: ${id}`);
            return res.status(404).json({
                success: false,
                error: `Performance not found for ID: ${id}`,
            });
        }

        res.status(200).json({
            success: true,
            data: performance,
        });
    } catch (error) {
        console.error("Error in getPerformanceById:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to fetch performance: ${error.message}`,
        });
    }
};

// Get all performances
exports.getAllPerformances = async(req, res, next) => {
    try {
        const { name } = req.query;
        let query = {};
        if (name) {
            query.name = new RegExp(name, "i");
        }
        const performances = await Performance.find(query);
        res.status(200).json({
            success: true,
            count: performances.length,
            data: performances,
        });
    } catch (error) {
        console.error("Error in getAllPerformances:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to fetch performances: ${error.message}`,
        });
    }
};

// Create a new performance
exports.createPerformance = [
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
        return true; // Skip if start date is invalid (handled by its own validator)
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
        return true; // Skip if start date is invalid
      }
      const [compDay, compMonth, compYear] = completionDate.split('/').map(Number);
      const [startDay, startMonth, startYear] = req.body.internshipstartdate.split('/').map(Number);
      const completionDateObj = new Date(compYear, compMonth - 1, compDay);
      const startDateObj = new Date(startYear, startMonth - 1, startDay);
      return completionDateObj >= startDateObj;
    }).withMessage('Completion date must be on or after start date'),
  body('performance')
    .optional()
    .isIn(['Average', 'Good', 'Excellent']).withMessage('Performance rating must be Average, Good, or Excellent'),
  body('projectsDone')
    .optional()
    .isInt({ min: 0, max: 50 }).withMessage('Projects done must be an integer between 0 and 50'),

  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    try {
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
        performance: req.body.performance || undefined,
        projectsDone: req.body.projectsDone !== undefined ? parseInt(req.body.projectsDone, 10) : undefined,
      });

      const performance = await Performance.create(sanitizedData);
      res.status(201).json({
        success: true,
        data: performance,
      });
    } catch (error) {
      console.error("Error in createPerformance:", error.message, error.stack);
      res.status(500).json({
        success: false,
        error: `Failed to create performance: ${error.message}`,
      });
    }
  },
];

// Update a performance by ID (PUT)
exports.updatePerformance = async(req, res, next) => {
  try {
    const { id } = req.params;
    console.log(`Updating performance for ID: ${id}`);
    console.log("Request body:", req.body);

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      console.warn(`Invalid performance ID: ${id}`);
      return res.status(400).json({
        success: false,
        error: "Invalid performance ID format",
      });
    }

    const { performance, projectsDone } = req.body;
    if (!performance || projectsDone === undefined) {
      console.warn("Update performance: Missing required fields (performance or projectsDone)");
      return res.status(400).json({
        success: false,
        error: "Performance rating and projects done are required",
      });
    }

    const validPerformances = ["Average", "Good", "Excellent"];
    if (!validPerformances.includes(performance)) {
      console.warn(`Invalid performance rating: ${performance}`);
      return res.status(400).json({
        success: false,
        error: "Performance rating must be Average, Good, or Excellent",
      });
    }

    if (!Number.isInteger(projectsDone) || projectsDone < 0 || projectsDone > 50) {
      console.warn(`Invalid projectsDone value: ${projectsDone}`);
      return res.status(400).json({
        success: false,
        error: "Projects done must be an integer between 0 and 50",
      });
    }

    const updatedPerformance = await Performance.findByIdAndUpdate(
      id, { performance, projectsDone }, { new: true, runValidators: true }
    );

    if (!updatedPerformance) {
      console.warn(`Performance not found with ID: ${id}`);
      return res.status(404).json({
        success: false,
        error: `Performance not found for ID: ${id}`,
      });
    }

    // Logic to handle Placement model
    if (performance === "Good" || performance === "Excellent") {
      // Add or update record in Placement
      await Placement.findOneAndUpdate(
        { email: updatedPerformance.email }, // Match by email to avoid duplicates
        { ...updatedPerformance.toObject(), performance, projectsDone },
        { upsert: true, new: true, runValidators: true }
      );
      console.log(`Added/Updated record in Placement for email: ${updatedPerformance.email}`);
    } else {
      // Remove from Placement if performance is Average
      await Placement.findOneAndDelete({ email: updatedPerformance.email });
      console.log(`Removed record from Placement for email: ${updatedPerformance.email}`);
    }

    console.log(`Performance updated with ID: ${updatedPerformance._id}`);
    res.status(200).json({
      success: true,
      message: "Performance updated successfully",
      data: updatedPerformance,
    });
  } catch (error) {
    console.error(`Error updating performance: ${error.message}`, error.stack);
    res.status(500).json({
      success: false,
      error: `Failed to update performance: ${error.message}`,
    });
  }
};

// Patch a performance by ID (PATCH)
exports.patchPerformance = async(req, res, next) => {
  try {
    const { id } = req.params;
    console.log(`Patching performance for ID: ${id}`);
    console.log("Request body:", req.body);

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      console.warn(`Invalid performance ID: ${id}`);
      return res.status(400).json({
        success: false,
        error: "Invalid performance ID format",
      });
    }

    const updates = {};
    if (req.body.performance) {
      const validPerformances = ["Average", "Good", "Excellent"];
      if (!validPerformances.includes(req.body.performance)) {
        console.warn(`Invalid performance rating: ${req.body.performance}`);
        return res.status(400).json({
          success: false,
          error: "Performance rating must be Average, Good, or Excellent",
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

    if (Object.keys(updates).length === 0) {
      console.warn("Patch performance: No valid fields to update");
      return res.status(400).json({
        success: false,
        error: "No valid fields to update",
      });
    }

    const updatedPerformance = await Performance.findByIdAndUpdate(
      id, updates, { new: true, runValidators: true }
    );

    if (!updatedPerformance) {
      console.warn(`Performance not found with ID: ${id}`);
      return res.status(404).json({
        success: false,
        error: `Performance not found for ID: ${id}`,
      });
    }

    // Logic to handle Placement model
    if (updates.performance) {
      if (updates.performance === "Good" || updates.performance === "Excellent") {
        await Placement.findOneAndUpdate(
          { email: updatedPerformance.email },
          { ...updatedPerformance.toObject() },
          { upsert: true, new: true, runValidators: true }
        );
        console.log(`Added/Updated record in Placement for email: ${updatedPerformance.email}`);
      } else {
        await Placement.findOneAndDelete({ email: updatedPerformance.email });
        console.log(`Removed record from Placement for email: ${updatedPerformance.email}`);
      }
    }

    console.log(`Performance patched with ID: ${updatedPerformance._id}`);
    res.status(200).json({
      success: true,
      message: "Performance patched successfully",
      data: updatedPerformance,
    });
  } catch (error) {
    console.error(`Error patching performance: ${error.message}`, error.stack);
    res.status(500).json({
      success: false,
      error: `Failed to patch performance: ${error.message}`,
    });
  }
};

// Delete a performance by ID
exports.deletePerformance = async(req, res, next) => {
  try {
    const { id } = req.params;
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      console.warn(`Invalid performance ID: ${id}`);
      return res.status(400).json({
        success: false,
        error: "Invalid performance ID format",
      });
    }

    const performance = await Performance.findByIdAndDelete(id);
    if (!performance) {
      console.warn(`Performance not found with ID: ${id}`);
      return res.status(404).json({
        success: false,
        error: "Performance not found",
      });
    }

    // Also delete from Placement if exists
    await Placement.findOneAndDelete({ email: performance.email });
    console.log(`Removed record from Placement for email: ${performance.email}`);

    console.log(`Performance deleted with ID: ${id}`);
    res.status(200).json({
      success: true,
      message: "Performance record deleted successfully",
      data: {},
    });
  } catch (error) {
    console.error(`Error deleting performance: ${error.message}`, error.stack);
    res.status(500).json({
      success: false,
      error: `Failed to delete performance: ${error.message}`,
    });
  }
};