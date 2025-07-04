import Student from '../models/Student.js';
import Performance from '../models/Performance.js';
import { body, validationResult } from 'express-validator';
import sanitizeHtml from 'sanitize-html';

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
        sanitized[key] = key === 'startYear' || key === 'endYear' || key === 'batch' ? Number(obj[key]) : sanitizeInput(obj[key]);
      }
    }
  }
  return sanitized;
};

const validatePhoneNumber = (phoneNo) => /^[6-9]\d{9}$/.test(phoneNo);

const validateYear = (year) => {
  const numYear = Number(year);
  return numYear >= 2000 && numYear <= 2030;
};

const validateSkills = (skills) => Array.isArray(skills) && skills.every(skill => /^[A-Za-z\s.]{1,50}$/.test(skill));

const validateDateFormat = (date) => /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/.test(date);

export const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find();
    res.status(200).json({ success: true, count: students.length, data: students });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch students' });
  }
};

export const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, error: 'Student not found' });
    res.status(200).json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const createStudent = [
  // Validation middlewares
  body('name').trim().notEmpty().isLength({ min: 3, max: 30 }).matches(/^[A-Za-z\s]+$/),
  body('email').trim().notEmpty().isEmail(),
  body('phoneNo').trim().notEmpty().custom(validatePhoneNumber),
  body('batch').notEmpty().custom(validateYear),
  body('startYear').notEmpty().custom(validateYear),
  body('endYear').notEmpty().custom(validateYear).custom((endYear, { req }) => Number(endYear) > Number(req.body.startYear)),
  body('courseName').trim().notEmpty().isLength({ min: 3, max: 64 }).matches(/^[A-Za-z\s]+$/),
  body('skills').notEmpty().custom((value) => {
    let skills;
    try {
      skills = typeof value === 'string' ? JSON.parse(value) : value;
    } catch {
      throw new Error('Skills must be a valid JSON array');
    }
    return validateSkills(skills);
  }),
  body('resume').notEmpty(),
  body('hrRound').notEmpty().isIn(['Yes', 'No']),
  body('techRound').notEmpty().isIn(['Yes', 'No']),
  body('alignedInternship').trim().notEmpty().isLength({ min: 3, max: 64 }).matches(/^[A-Za-z\s]+$/),
  body('companyName').trim().notEmpty().isLength({ min: 3, max: 30 }).matches(/^[A-Za-z\s]+$/),
  body('domain').trim().notEmpty().isLength({ min: 3, max: 64 }).matches(/^[A-Za-z\s]+$/),
  body('hrContact').optional({ checkFalsy: true }).trim().custom(value => !value || validatePhoneNumber(value)),
  body('internshipstartdate').notEmpty().custom(validateDateFormat),
  body('internshipenddate').notEmpty().custom(validateDateFormat).custom((endDate, { req }) => {
    const [ed, em, ey] = endDate.split('/').map(Number);
    const [sd, sm, sy] = req.body.internshipstartdate.split('/').map(Number);
    return new Date(ey, em - 1, ed) > new Date(sy, sm - 1, sd);
  }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    try {
      const sanitizedData = sanitizeObject(req.body);
      const student = await Student.create(sanitizedData);
      res.status(201).json({ success: true, data: student });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  },
];

export const updateStudent = [
  body('name').trim().notEmpty().isLength({ min: 3, max: 30 }).matches(/^[A-Za-z\s]+$/),
  body('email').trim().notEmpty().isEmail(),
  body('phoneNo').trim().notEmpty().custom(validatePhoneNumber),
  body('batch').optional().custom(validateYear),
  body('startYear').notEmpty().custom(validateYear),
  body('endYear').notEmpty().custom(validateYear).custom((endYear, { req }) => Number(endYear) > Number(req.body.startYear)),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    try {
      const sanitizedData = sanitizeObject(req.body);
      const student = await Student.findById(req.params.id);
      if (!student) return res.status(404).json({ success: false, error: 'Student not found' });
      Object.assign(student, sanitizedData);
      await student.save();
      res.status(200).json({ success: true, data: student });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  },
];

export const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ success: false, error: 'Student not found' });
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to delete student' });
  }
};

export const markAsComplete = [
  body('internshipCompletionDate').optional().custom(value => !value || validateDateFormat(value)),
  async (req, res) => {
    try {
      const { id } = req.params;
      let { internshipCompletionDate } = req.body;

      const student = await Student.findById(id);
      if (!student) return res.status(404).json({ success: false, error: 'Student not found' });
      if (student.isCompleted) return res.status(400).json({ success: false, error: 'Already completed' });

      const startDate = new Date(...student.internshipstartdate.split('/').reverse());
      const today = new Date();
      internshipCompletionDate = internshipCompletionDate || `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;

      const compDate = new Date(...internshipCompletionDate.split('/').reverse());
      if (compDate < startDate) internshipCompletionDate = student.internshipstartdate;

      const performanceData = { ...student.toObject(), internshipCompletionDate, performance: undefined, projectsDone: undefined };
      await Performance.create(performanceData);

      student.isCompleted = true;
      student.internshipCompletionDate = internshipCompletionDate;
      await student.save();

      res.status(200).json({ success: true, message: 'Marked as complete', data: student });
    } catch (error) {
      res.status(500).json({ success: false, error: `Failed: ${error.message}` });
    }
  },
];