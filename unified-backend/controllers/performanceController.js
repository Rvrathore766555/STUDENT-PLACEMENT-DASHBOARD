import Performance from '../models/Performance.js';
import Placement from '../models/Placement.js';
import { body, validationResult } from 'express-validator';
import sanitizeHtml from 'sanitize-html';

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

const validatePhoneNumber = (phoneNo) => /^[6-9]\d{9}$/.test(phoneNo);

const validateYear = (year) => {
  const numYear = parseInt(year, 10);
  return numYear >= 2000 && numYear <= 2030;
};

const validateSkills = (skills) => Array.isArray(skills) && skills.every((skill) => /^[A-Za-z\s.]{1,50}$/.test(skill));

const validateDateFormat = (date) => /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/.test(date);

export const getPerformanceById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ success: false, error: 'Invalid performance ID format' });
    }

    const performance = await Performance.findById(id);
    if (!performance) {
      return res.status(404).json({ success: false, error: `Performance not found for ID: ${id}` });
    }

    res.status(200).json({ success: true, data: performance });
  } catch (error) {
    res.status(500).json({ success: false, error: `Failed to fetch performance: ${error.message}` });
  }
};

export const getAllPerformances = async (req, res) => {
  try {
    const { name } = req.query;
    const query = name ? { name: new RegExp(name, 'i') } : {};
    const performances = await Performance.find(query);
    res.status(200).json({ success: true, count: performances.length, data: performances });
  } catch (error) {
    res.status(500).json({ success: false, error: `Failed to fetch performances: ${error.message}` });
  }
};

export const createPerformance = [
  // Validation middleware
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 3, max: 30 }).withMessage('Name must be 3-30 characters long').matches(/^[A-Za-z\s]+$/).withMessage('Name can only contain letters and spaces'),
  body('email').trim().notEmpty().withMessage('Email is required').isEmail().withMessage('Invalid email format'),
  body('phoneNo').trim().notEmpty().withMessage('Phone number is required').custom(validatePhoneNumber).withMessage('Phone number must be valid'),
  body('batch').notEmpty().withMessage('Batch year is required').custom(validateYear).withMessage('Batch year invalid'),
  // ... other validations ...

  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const sanitizedData = sanitizeObject({ ...req.body });
      const performance = await Performance.create(sanitizedData);
      res.status(201).json({ success: true, data: performance });
    } catch (error) {
      res.status(500).json({ success: false, error: `Failed to create performance: ${error.message}` });
    }
  },
];

export const updatePerformance = async (req, res) => {
  try {
    const { id } = req.params;
    const { performance, projectsDone } = req.body;

    if (!id.match(/^[0-9a-fA-F]{24}$/) || !performance || projectsDone === undefined) {
      return res.status(400).json({ success: false, error: 'Invalid input' });
    }

    const updatedPerformance = await Performance.findByIdAndUpdate(id, { performance, projectsDone }, { new: true, runValidators: true });

    if (!updatedPerformance) {
      return res.status(404).json({ success: false, error: 'Performance not found' });
    }

    if (['Good', 'Excellent'].includes(performance)) {
      await Placement.findOneAndUpdate({ email: updatedPerformance.email }, { ...updatedPerformance.toObject(), performance, projectsDone }, { upsert: true, new: true, runValidators: true });
    } else {
      await Placement.findOneAndDelete({ email: updatedPerformance.email });
    }

    res.status(200).json({ success: true, message: 'Performance updated', data: updatedPerformance });
  } catch (error) {
    res.status(500).json({ success: false, error: `Failed to update performance: ${error.message}` });
  }
};

export const patchPerformance = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = {};

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ success: false, error: 'Invalid ID format' });
    }

    if (req.body.performance) {
      const validPerformances = ['Average', 'Good', 'Excellent'];
      if (!validPerformances.includes(req.body.performance)) {
        return res.status(400).json({ success: false, error: 'Invalid performance value' });
      }
      updates.performance = req.body.performance;
    }

    if (req.body.projectsDone !== undefined) {
      const pd = parseInt(req.body.projectsDone, 10);
      if (!Number.isInteger(pd) || pd < 0 || pd > 50) {
        return res.status(400).json({ success: false, error: 'Invalid projectsDone' });
      }
      updates.projectsDone = pd;
    }

    const updatedPerformance = await Performance.findByIdAndUpdate(id, updates, { new: true, runValidators: true });

    if (!updatedPerformance) {
      return res.status(404).json({ success: false, error: 'Performance not found' });
    }

    if (updates.performance) {
      if (['Good', 'Excellent'].includes(updates.performance)) {
        await Placement.findOneAndUpdate({ email: updatedPerformance.email }, { ...updatedPerformance.toObject() }, { upsert: true, new: true, runValidators: true });
      } else {
        await Placement.findOneAndDelete({ email: updatedPerformance.email });
      }
    }

    res.status(200).json({ success: true, message: 'Performance patched', data: updatedPerformance });
  } catch (error) {
    res.status(500).json({ success: false, error: `Failed to patch performance: ${error.message}` });
  }
};

export const deletePerformance = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ success: false, error: 'Invalid ID format' });
    }

    const performance = await Performance.findByIdAndDelete(id);

    if (!performance) {
      return res.status(404).json({ success: false, error: 'Performance not found' });
    }

    await Placement.findOneAndDelete({ email: performance.email });

    res.status(200).json({ success: true, message: 'Performance deleted', data: {} });
  } catch (error) {
    res.status(500).json({ success: false, error: `Failed to delete performance: ${error.message}` });
  }
};