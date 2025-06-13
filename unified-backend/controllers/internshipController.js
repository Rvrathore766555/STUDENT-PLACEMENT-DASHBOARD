const Internship = require('../models/Internship');
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const sanitizeHtml = require('sanitize-html');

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
      if (Array.isArray(obj[key])) {
        sanitized[key] = obj[key].map(item => sanitizeInput(item));
      } else {
        sanitized[key] = sanitizeInput(obj[key]);
      }
    }
  }
  return sanitized;
};

const validatePhoneNumber = (phoneNo) => {
  return /^[6-9]\d{9}$/.test(phoneNo);
};

const validateYear = (year) => {
  const numYear = parseInt(year, 10);
  return numYear >= 2000 && numYear <= 2030;
};

const validateSkills = (skills) => {
  return Array.isArray(skills) && skills.every(skill => /^[A-Za-z\s]{1,50}$/.test(skill));
};

exports.createInternship = [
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
        skills = JSON.parse(value);
      } catch (e) {
        throw new Error('Skills must be a valid JSON array');
      }
      return validateSkills(skills);
    }).withMessage('Each skill must be 1-50 characters long and contain only letters and spaces'),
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
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      if (!req.file) {
        return res.status(400).json({ errors: [{ msg: 'Resume is required', param: 'resume' }] });
      }

      if (req.file.mimetype !== 'application/pdf') {
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ errors: [{ msg: 'Only PDF files are allowed', param: 'resume' }] });
      }

      if (req.file.size > 10 * 1024 * 1024) {
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ errors: [{ msg: 'File size should not exceed 10MB', param: 'resume' }] });
      }

      const sanitizedData = sanitizeObject({
        name: req.body.name,
        email: req.body.email,
        phoneNo: req.body.phoneNo,
        batch: parseInt(req.body.batch, 10),
        startYear: parseInt(req.body.startYear, 10),
        endYear: parseInt(req.body.endYear, 10),
        courseName: req.body.courseName,
        skills: JSON.parse(req.body.skills),
        hrRound: req.body.hrRound,
        techRound: req.body.techRound,
        alignedInternship: req.body.alignedInternship,
        companyName: req.body.companyName,
        domain: req.body.domain,
        hrContact: req.body.hrContact || null,
        resume: req.file.path,
      });

      const internship = new Internship(sanitizedData);
      await internship.save();
      res.status(201).json({ message: 'Internship created successfully', internship });
    } catch (error) {
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      console.error('Error creating internship:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },
];

exports.getAllInternships = async (req, res) => {
  try {
    const internships = await Internship.find().sort({ createdAt: -1 });
    res.status(200).json(internships);
  } catch (error) {
    console.error('Error fetching internships:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getInternshipById = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ message: 'Internship not found' });
    }
    res.status(200).json(internship);
  } catch (error) {
    console.error('Error fetching internship:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateInternship = [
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
    .custom(validateSkills).withMessage('Each skill must be 1-50 characters long and contain only letters and spaces'),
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
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const internship = await Internship.findById(req.params.id);
      if (!internship) {
        return res.status(404).json({ message: 'Internship not found' });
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
        hrRound: req.body.hrRound,
        techRound: req.body.techRound,
        alignedInternship: req.body.alignedInternship,
        companyName: req.body.companyName,
        domain: req.body.domain,
        hrContact: req.body.hrContact || null,
        resume: internship.resume,
      });

      Object.assign(internship, sanitizedData);
      await internship.save();
      res.status(200).json({ message: 'Internship updated successfully', internship });
    } catch (error) {
      console.error('Error updating internship:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },
];

exports.deleteInternship = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ message: 'Internship not found' });
    }

    if (internship.resume && fs.existsSync(internship.resume)) {
      fs.unlinkSync(internship.resume);
    }

    await Internship.deleteOne({ _id: req.params.id });
    res.status(200).json({ message: 'Internship deleted successfully' });
  } catch (error) {
    console.error('Error deleting internship:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};