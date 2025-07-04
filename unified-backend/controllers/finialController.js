import Finial from '../models/final.js';
import Placement from '../models/Placement.js';
import { body, validationResult } from 'express-validator';
import sanitizeHtml from 'sanitize-html';

// Sanitize individual input string to prevent XSS
const sanitizeInput = (input) => {
  if (typeof input === 'string') {
    return sanitizeHtml(input.trim(), {
      allowedTags: [],
      allowedAttributes: {},
    });
  }
  return input;
};

// Sanitize all fields in an object
const sanitizeObject = (obj) => {
  const sanitized = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      sanitized[key] = Array.isArray(obj[key])
        ? obj[key].map(item => sanitizeInput(item))
        : sanitizeInput(obj[key]);
    }
  }
  return sanitized;
};

// Validation helpers
const validatePhoneNumber = (phoneNo) => /^[6-9]\d{9}$/.test(phoneNo);
const validateYear = (year) => parseInt(year, 10) >= 2000 && parseInt(year, 10) <= 2030;
const validateSkills = (skills) => Array.isArray(skills) && skills.every(skill => /^[A-Za-z\s.]{1,50}$/.test(skill));
const validateDateFormat = (date) => /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/.test(date);
const validateFinalDateFormat = (date) => /^(0[1-9]|[12][0-9]|3[01])-(0[1-9]|1[0-2])-[0-9]{4}$/.test(date);
const validateTimeFormat = (time) => /^([1-9]|1[0-2]):[0-5][0-9] (AM|PM)$/.test(time);
const validateBatchName = (batchName) => ['1-Year Diploma', 'Specialization'].includes(batchName);

// Get a finial record by ID
export const getFinialById = async (req, res) => {
  const { id } = req.params;
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({ success: false, error: 'Invalid finial ID format' });
  }
  const finial = await Finial.findById(id);
  if (!finial) {
    return res.status(404).json({ success: false, error: 'Finial record not found' });
  }
  res.status(200).json({ success: true, data: finial });
};

// Get all finial records, optionally filtered by name
export const getAllFinials = async (req, res) => {
  const { name } = req.query;
  const query = name ? { name: new RegExp(name, 'i') } : {};
  const finials = await Finial.find(query).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: finials.length, data: finials });
};

// Validation middleware array for creating a finial record
export const createFinialValidators = [
  body('name').trim().notEmpty().isLength({ min: 3, max: 30 }).matches(/^[A-Za-z\s]+$/),
  body('email').trim().notEmpty().isEmail(),
  body('phoneNo').trim().notEmpty().custom(validatePhoneNumber),
  body('batch').notEmpty().custom(validateYear),
  body('startYear').notEmpty().custom(validateYear),
  body('endYear').notEmpty().custom(validateYear)
    .custom((endYear, { req }) => parseInt(endYear) > parseInt(req.body.startYear)),
  body('courseName').trim().notEmpty().isLength({ min: 3, max: 64 }).matches(/^[A-Za-z\s]+$/),
  body('skills').notEmpty().custom(value => validateSkills(typeof value === 'string' ? JSON.parse(value) : value)),
  body('resume').notEmpty(),
  body('hrRound').notEmpty().isIn(['Yes', 'No']),
  body('techRound').notEmpty().isIn(['Yes', 'No']),
  body('alignedInternship').trim().notEmpty().isLength({ min: 3, max: 64 }).matches(/^[A-Za-z\s]+$/),
  body('companyName').trim().notEmpty().isLength({ min: 3, max: 30 }).matches(/^[A-Za-z\s]+$/),
  body('domain').trim().notEmpty().isLength({ min: 3, max: 64 }).matches(/^[A-Za-z\s]+$/),
  body('internshipstartdate').notEmpty().custom(validateDateFormat),
  body('internshipenddate').notEmpty().custom(validateDateFormat),
  body('internshipCompletionDate').notEmpty().custom(validateDateFormat),
  body('performance').notEmpty().isIn(['Good', 'Excellent']),
  body('projectsDone').notEmpty().isInt({ min: 0, max: 50 }),
  body('callResponse').notEmpty().isIn(['Positive', 'Negative', 'Not Picked', 'Not Interested']),
  body('batchname').trim().notEmpty().custom(validateBatchName),
  body('company').trim().notEmpty().isLength({ min: 3, max: 30 }).matches(/^[A-Za-z\s]+$/),
  body('interviewCount').notEmpty().isInt({ min: 0 }),
];

// Create a new finial record
export const createFinial = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { name, email, phoneNo } = req.body;
  const placement = await Placement.findOne({ name, email, phoneNo });
  if (!placement) return res.status(404).json({ success: false, error: 'Placement record not found' });

  const sanitizedData = sanitizeObject(req.body);
  const finial = await Finial.create(sanitizedData);
  res.status(201).json({ success: true, data: finial });
};

// Update finial record by ID (PUT)
export const updateFinial = async (req, res) => {
  const { id } = req.params;
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({ success: false, error: 'Invalid finial ID format' });
  }

  const sanitizedData = sanitizeObject(req.body);
  const finial = await Finial.findByIdAndUpdate(id, sanitizedData, { new: true, runValidators: true });
  if (!finial) {
    return res.status(404).json({ success: false, error: 'Finial record not found' });
  }

  res.status(200).json({ success: true, data: finial });
};

// Delete a finial record by ID
export const deleteFinial = async (req, res) => {
  const { id } = req.params;
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({ success: false, error: 'Invalid finial ID format' });
  }

  const finial = await Finial.findByIdAndDelete(id);
  if (!finial) {
    return res.status(404).json({ success: false, error: 'Finial record not found' });
  }

  res.status(200).json({ success: true, message: 'Finial record deleted successfully' });
};

// Bulk delete finial records by IDs array
export const bulkDeleteFinials = async (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ success: false, error: 'Invalid or empty IDs array' });
  }

  const result = await Finial.deleteMany({ _id: { $in: ids } });
  if (result.deletedCount === 0) {
    return res.status(404).json({ success: false, error: 'No finial records found to delete' });
  }

  res.status(200).json({ success: true, message: `${result.deletedCount} finial records deleted successfully` });
};

// Partial update finial record by ID (PATCH)
export const patchFinial = async (req, res) => {
  const { id } = req.params;

  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({ success: false, error: 'Invalid finial ID format' });
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const sanitizedData = sanitizeObject(req.body);

    const finial = await Finial.findByIdAndUpdate(id, { $set: sanitizedData }, {
      new: true,
      runValidators: true,
    });

    if (!finial) {
      return res.status(404).json({ success: false, error: 'Finial record not found' });
    }

    res.status(200).json({ success: true, data: finial });
  } catch (error) {
    res.status(500).json({ success: false, error: `Failed to update finial record: ${error.message}` });
  }
};
