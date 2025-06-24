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

// Get placement by ID
exports.getPlacementById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            console.warn(`Invalid placement ID: ${id}`);
            return res.status(400).json({
                success: false,
                error: "Invalid placement ID format",
            });
        }

        const placement = await Placement.findById(id);
        if (!placement) {
            console.warn(`Placement not found with ID: ${id}`);
            return res.status(404).json({
                success: false,
                error: `Placement not found for ID: ${id}`,
            });
        }

        res.status(200).json({
            success: true,
            data: placement,
        });
    } catch (error) {
        console.error("Error in getPlacementById:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to fetch placement: ${error.message}`,
        });
    }
};

// Get all placements
exports.getAllPlacements = async (req, res, next) => {
    try {
        const { name } = req.query;
        let query = {};
        if (name) {
            query.name = new RegExp(name, "i");
        }
        const placements = await Placement.find(query).sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: placements.length,
            data: placements,
        });
    } catch (error) {
        console.error("Error in getAllPlacements:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to fetch placements: ${error.message}`,
        });
    }
};

// Create a new placement
exports.createPlacement = [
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
  body('placementStatus')
    .optional()
    .isIn(['Placed', 'Not Placed']).withMessage('Placement status must be Placed or Not Placed'),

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
        performance: req.body.performance,
        projectsDone: parseInt(req.body.projectsDone, 10),
        placementStatus: req.body.placementStatus || "Not Placed",
      });

      const placement = await Placement.create(sanitizedData);
      res.status(201).json({
        success: true,
        data: placement,
      });
    } catch (error) {
      console.error("Error in createPlacement:", error.message, error.stack);
      res.status(500).json({
        success: false,
        error: `Failed to create placement: ${error.message}`,
      });
    }
  },
];

// Delete a single placement by ID
exports.deletePlacement = async (req, res, next) => {
    try {
        const placementId = req.params.id;
        if (!placementId.match(/^[0-9a-fA-F]{24}$/)) {
            console.warn(`Invalid placement ID: ${placementId}`);
            return res.status(400).json({
                success: false,
                error: "Invalid placement ID format",
            });
        }

        const placement = await Placement.findByIdAndDelete(placementId);
        if (!placement) {
            return res.status(404).json({
                success: false,
                error: "Placement not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Placement deleted successfully",
            data: {},
        });
    } catch (error) {
        console.error("Error in deletePlacement:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to delete placement: ${error.message}`,
        });
    }
};

// Bulk delete placements by IDs
exports.bulkDeletePlacements = async (req, res, next) => {
    try {
        const { ids } = req.body;

        if (!Array.isArray(ids) || ids.length === 0) {
            return res.status(400).json({
                success: false,
                error: "Invalid or empty IDs array",
            });
        }

        const result = await Placement.deleteMany({ _id: { $in: ids } });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                success: false,
                error: "No placements found to delete",
            });
        }

        res.status(200).json({
            success: true,
            message: `${result.deletedCount} placements deleted successfully`,
        });
    } catch (error) {
        console.error("Error in bulkDeletePlacements:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to bulk delete placements: ${error.message}`,
        });
    }
};

// Update a single placement by ID (PUT)
exports.updatePlacement = async (req, res, next) => {
    try {
        const { id } = req.params;
        console.log(`Updating placement for ID: ${id}`);
        console.log("Request body:", req.body);

        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            console.warn(`Invalid placement ID: ${id}`);
            return res.status(400).json({
                success: false,
                error: "Invalid placement ID format",
            });
        }

        const {
            name, email, phoneNo, batch, startYear, endYear, courseName, skills,
            resume, hrRound, techRound, alignedInternship, companyName, domain,
            hrContact, internshipstartdate, internshipenddate, internshipCompletionDate,
            performance, projectsDone, placementStatus
        } = req.body;

        if (!name || !email || !phoneNo || !batch || !startYear || !endYear || !courseName ||
            !skills || !resume || !hrRound || !techRound || !alignedInternship || !companyName ||
            !domain || !internshipstartdate || !internshipenddate || !internshipCompletionDate ||
            !performance || projectsDone === undefined || !placementStatus) {
            console.warn("Update placement: Missing required fields");
            return res.status(400).json({
                success: false,
                error: "All fields are required",
            });
        }

        const validPerformances = ["Good", "Excellent"];
        if (!validPerformances.includes(performance)) {
            console.warn(`Invalid performance rating: ${performance}`);
            return res.status(400).json({
                success: false,
                error: "Performance rating must be Good or Excellent",
            });
        }

        if (!Number.isInteger(parseInt(projectsDone)) || parseInt(projectsDone) < 0 || parseInt(projectsDone) > 50) {
            console.warn(`Invalid projectsDone value: ${projectsDone}`);
            return res.status(400).json({
                success: false,
                error: "Projects done must be an integer between 0 and 50",
            });
        }

        const validPlacementStatuses = ["Placed", "Not Placed"];
        if (!validPlacementStatuses.includes(placementStatus)) {
            console.warn(`Invalid placementStatus value: ${placementStatus}`);
            return res.status(400).json({
                success: false,
                error: "Placement status must be Placed or Not Placed",
            });
        }

        const sanitizedData = sanitizeObject({
            name, email, phoneNo,
            batch: parseInt(batch, 10),
            startYear: parseInt(startYear, 10),
            endYear: parseInt(endYear, 10),
            courseName, skills, resume, hrRound, techRound, alignedInternship,
            companyName, domain, hrContact: hrContact || null,
            internshipstartdate, internshipenddate, internshipCompletionDate,
            performance, projectsDone: parseInt(projectsDone, 10),
            placementStatus
        });

        const placement = await Placement.findByIdAndUpdate(id, sanitizedData, {
            new: true,
            runValidators: true,
        });

        if (!placement) {
            return res.status(404).json({
                success: false,
                error: "Placement not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Placement updated successfully",
            data: placement,
        });
    } catch (error) {
        console.error("Error in updatePlacement:", error.message, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to update placement: ${error.message}`,
        });
    }
};

// Patch a placement by ID (PATCH)
exports.patchPlacement = async (req, res, next) => {
    try {
        const { id } = req.params;
        console.log(`Patching placement for ID: ${id}`);
        console.log("Request body:", req.body);

        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            console.warn(`Invalid placement ID: ${id}`);
            return res.status(400).json({
                success: false,
                error: "Invalid placement ID format",
            });
        }

        const updates = {};

        // Validate performance
        if (req.body.performance) {
            const validPerformances = ["Good", "Excellent"];
            if (!validPerformances.includes(req.body.performance)) {
                console.warn(`Invalid performance rating: ${req.body.performance}`);
                return res.status(400).json({
                    success: false,
                    error: "Performance rating must be Good or Excellent",
                });
            }
            updates.performance = sanitizeInput(req.body.performance);
        }

        // Validate projectsDone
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

        // Validate placementStatus (bypass sanitization as it's a controlled enum)
        if (req.body.placementStatus) {
            const validPlacementStatuses = ["Placed", "Not Placed"];
            if (!validPlacementStatuses.includes(req.body.placementStatus)) {
                console.warn(`Invalid placementStatus value: ${req.body.placementStatus}`);
                return res.status(400).json({
                    success: false,
                    error: "Placement status must be Placed or Not Placed",
                });
            }
            updates.placementStatus = req.body.placementStatus;
            console.log(`Adding placementStatus to updates: ${req.body.placementStatus}`);
        }

        // Check if there are any valid fields to update
        if (Object.keys(updates).length === 0) {
            console.warn("Patch placement: No valid fields to update");
            return res.status(400).json({
                success: false,
                error: "No valid fields to update",
            });
        }

        console.log(`Applying updates: ${JSON.stringify(updates)}`);

        const updatedPlacement = await Placement.findByIdAndUpdate(
            id,
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!updatedPlacement) {
            console.warn(`Placement not found with ID: ${id}`);
            return res.status(404).json({
                success: false,
                error: `Placement not found for ID: ${id}`,
            });
        }

        console.log(`Placement patched with ID: ${updatedPlacement._id}`);
        res.status(200).json({
            success: true,
            message: "Placement patched successfully",
            data: updatedPlacement,
        });
    } catch (error) {
        console.error(`Error patching placement: ${error.message}`, error.stack);
        res.status(500).json({
            success: false,
            error: `Failed to patch placement: ${error.message}`,
        });
    }
};