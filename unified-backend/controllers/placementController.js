import Placement from "../models/Placement.js";
import { body, validationResult } from "express-validator";
import sanitizeHtml from "sanitize-html";

// Sanitize input to prevent XSS
const sanitizeInput = (input) => {
  if (typeof input === 'string') {
    return sanitizeHtml(input.trim(), { allowedTags: [], allowedAttributes: {} });
  }
  return input;
};

// Sanitize object fields
const sanitizeObject = (obj) => {
  const sanitized = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      sanitized[key] = Array.isArray(obj[key])
        ? obj[key].map((item) => sanitizeInput(item))
        : sanitizeInput(obj[key]);
    }
  }
  return sanitized;
};

// Validators
const validatePhoneNumber = (phoneNo) => /^[6-9]\d{9}$/.test(phoneNo);
const validateYear = (year) => {
  const numYear = parseInt(year, 10);
  return numYear >= 2000 && numYear <= 2030;
};
const validateSkills = (skills) => Array.isArray(skills) && skills.every((skill) => /^[A-Za-z\s.]{1,50}$/.test(skill));
const validateDateFormat = (date) => /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/.test(date);

// GET placement by ID
export const getPlacementById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ success: false, error: "Invalid placement ID format" });
    }
    const placement = await Placement.findById(id);
    if (!placement) {
      return res.status(404).json({ success: false, error: `Placement not found for ID: ${id}` });
    }
    res.status(200).json({ success: true, data: placement });
  } catch (error) {
    res.status(500).json({ success: false, error: `Failed to fetch placement: ${error.message}` });
  }
};

// GET all placements
export const getAllPlacements = async (req, res) => {
  try {
    const { name } = req.query;
    const query = name ? { name: new RegExp(name, "i") } : {};
    const placements = await Placement.find(query).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: placements.length, data: placements });
  } catch (error) {
    res.status(500).json({ success: false, error: `Failed to fetch placements: ${error.message}` });
  }
};

// CREATE placement
export const createPlacement = [
  body("name").trim().notEmpty().withMessage("Name is required").isLength({ min: 3, max: 30 }).matches(/^[A-Za-z\s]+$/),
  body("email").trim().notEmpty().isEmail(),
  body("phoneNo").trim().notEmpty().custom(validatePhoneNumber),
  body("batch").notEmpty().custom(validateYear),
  body("startYear").notEmpty().custom(validateYear),
  body("endYear").notEmpty().custom(validateYear).custom((endYear, { req }) => parseInt(endYear, 10) > parseInt(req.body.startYear, 10)),
  body("courseName").trim().notEmpty().isLength({ min: 3, max: 64 }).matches(/^[A-Za-z\s]+$/),
  body("skills").notEmpty().custom((value) => {
    let skills;
    try {
      skills = typeof value === 'string' ? JSON.parse(value) : value;
    } catch {
      throw new Error("Skills must be a valid JSON array");
    }
    return validateSkills(skills);
  }),
  body("resume").notEmpty(),
  body("hrRound").notEmpty().isIn(["Yes", "No"]),
  body("techRound").notEmpty().isIn(["Yes", "No"]),
  body("alignedInternship").trim().notEmpty().isLength({ min: 3, max: 64 }).matches(/^[A-Za-z\s]+$/),
  body("companyName").trim().notEmpty().isLength({ min: 3, max: 30 }).matches(/^[A-Za-z\s]+$/),
  body("domain").trim().notEmpty().isLength({ min: 3, max: 64 }).matches(/^[A-Za-z\s]+$/),
  body("hrContact").optional({ checkFalsy: true }).custom((value) => !value || validatePhoneNumber(value)),
  body("internshipstartdate").notEmpty().custom(validateDateFormat),
  body("internshipenddate").notEmpty().custom(validateDateFormat).custom((endDate, { req }) => {
    const [d1, m1, y1] = endDate.split("/").map(Number);
    const [d2, m2, y2] = req.body.internshipstartdate.split("/").map(Number);
    return new Date(y1, m1 - 1, d1) - new Date(y2, m2 - 1, d2) >= 24 * 60 * 60 * 1000;
  }),
  body("internshipCompletionDate").notEmpty().custom(validateDateFormat).custom((date, { req }) => {
    const [d1, m1, y1] = date.split("/").map(Number);
    const [d2, m2, y2] = req.body.internshipstartdate.split("/").map(Number);
    return new Date(y1, m1 - 1, d1) >= new Date(y2, m2 - 1, d2);
  }),
  body("performance").notEmpty().isIn(["Good", "Excellent"]),
  body("projectsDone").notEmpty().isInt({ min: 0, max: 50 }),
  body("placementStatus").optional().isIn(["Placed", "Not Placed"]),

  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    try {
      const sanitizedData = sanitizeObject(req.body);
      const placement = await Placement.create(sanitizedData);
      res.status(201).json({ success: true, data: placement });
    } catch (error) {
      res.status(500).json({ success: false, error: `Failed to create placement: ${error.message}` });
    }
  },
];

// DELETE placement by ID
export const deletePlacement = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id.match(/^[0-9a-fA-F]{24}$/)) return res.status(400).json({ success: false, error: "Invalid placement ID format" });
    const placement = await Placement.findByIdAndDelete(id);
    if (!placement) return res.status(404).json({ success: false, error: "Placement not found" });
    res.status(200).json({ success: true, message: "Placement deleted successfully", data: {} });
  } catch (error) {
    res.status(500).json({ success: false, error: `Failed to delete placement: ${error.message}` });
  }
};

// BULK DELETE placements
export const bulkDeletePlacements = async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) return res.status(400).json({ success: false, error: "Invalid or empty IDs array" });
    const result = await Placement.deleteMany({ _id: { $in: ids } });
    if (result.deletedCount === 0) return res.status(404).json({ success: false, error: "No placements found to delete" });
    res.status(200).json({ success: true, message: `${result.deletedCount} placements deleted successfully` });
  } catch (error) {
    res.status(500).json({ success: false, error: `Failed to bulk delete placements: ${error.message}` });
  }
};

// UPDATE placement (PUT)
export const updatePlacement = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id.match(/^[0-9a-fA-F]{24}$/)) return res.status(400).json({ success: false, error: "Invalid placement ID format" });

    const sanitizedData = sanitizeObject(req.body);
    const placement = await Placement.findByIdAndUpdate(id, sanitizedData, { new: true, runValidators: true });

    if (!placement) return res.status(404).json({ success: false, error: "Placement not found" });

    res.status(200).json({ success: true, message: "Placement updated successfully", data: placement });
  } catch (error) {
    res.status(500).json({ success: false, error: `Failed to update placement: ${error.message}` });
  }
};

// PATCH placement (PATCH)
export const patchPlacement = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id.match(/^[0-9a-fA-F]{24}$/)) return res.status(400).json({ success: false, error: "Invalid placement ID format" });

    const updates = sanitizeObject(req.body);
    const placement = await Placement.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true });

    if (!placement) return res.status(404).json({ success: false, error: `Placement not found for ID: ${id}` });

    res.status(200).json({ success: true, message: "Placement patched successfully", data: placement });
  } catch (error) {
    res.status(500).json({ success: false, error: `Failed to patch placement: ${error.message}` });
  }
};
