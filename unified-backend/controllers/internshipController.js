import Internship from '../models/Internship.js';
import path from 'path';
import fs from 'fs';
import { body, validationResult } from 'express-validator';
import sanitizeHtml from 'sanitize-html';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import axios from 'axios';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Set pdfjs-dist worker
pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdfjs-dist/legacy/build/pdf.worker.mjs';

// Handle __dirname in ESM
const __filename = fileURLToPath(
    import.meta.url);
const __dirname = dirname(__filename);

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

// Fetch country codes and their validation patterns
const getCountryCodes = async() => {
    try {
        const response = await axios.get("https://restcountries.com/v3.1/all?fields=name,idd");
        return response.data
            .map((country) => {
                const code = country.idd.root + (country.idd.suffixes ? country.idd.suffixes[0] : "");
                return {
                    code: code || "+00",
                    country: country.name.common,
                    phoneLength: code === "+91" ? 10 : code === "+1" ? 10 : code === "+44" ? 10 : code === "+61" ? 9 : code === "+81" ? 10 : code === "+86" ? 11 : code === "+33" ? 9 : code === "+49" ? 10 : code === "+55" ? 11 : 10,
                    pattern: code === "+91" ? /^[6-9]\d{9}$/ : code === "+1" ? /^\d{10}$/ : code === "+44" ? /^\d{10}$/ : code === "+61" ? /^\d{9}$/ : code === "+81" ? /^\d{10}$/ : code === "+86" ? /^\d{11}$/ : code === "+33" ? /^\d{9}$/ : code === "+49" ? /^\d{10}$/ : code === "+55" ? /^\d{11}$/ : /^\d{9,11}$/,
                };
            })
            .filter((c) => c.code !== "+00")
            .sort((a, b) => a.country.localeCompare(b.country));
    } catch (error) {
        console.error("Error fetching countries:", error);
        return [
            { code: "+91", country: "India", phoneLength: 10, pattern: /^[6-9]\d{9}$/ },
            { code: "+1", country: "United States", phoneLength: 10, pattern: /^\d{10}$/ },
            { code: "+44", country: "United Kingdom", phoneLength: 10, pattern: /^\d{10}$/ },
        ];
    }
};

const validatePhoneNumber = async(phoneNo, countryCode) => {
    const countryCodes = await getCountryCodes();
    const selectedCountry = countryCodes.find((c) => c.code === countryCode) || {
        phoneLength: 10,
        pattern: /^\d{10}$/,
    };
    return phoneNo.length === selectedCountry.phoneLength && selectedCountry.pattern.test(phoneNo);
};

const validateYear = (year) => {
    const numYear = parseInt(year, 10);
    return numYear >= 2000 && numYear <= 2030;
};

const validateSkills = (skills) => {
    return Array.isArray(skills) && skills.every(skill => /^[A-Za-z\s.]{1,50}$/.test(skill));
};

// Function to check for malicious content in PDFs
const checkPDFForMaliciousContent = async(filePath) => {
    try {
        if (!fs.existsSync(filePath)) {
            console.error(`File not found at path: ${filePath}`);
            return { isMalicious: true, message: 'PDF file not found on server' };
        }
        console.log(`Reading PDF file: ${filePath}`);
        const dataBuffer = fs.readFileSync(filePath); // Returns Buffer
        const data = new Uint8Array(dataBuffer); // Convert Buffer to Uint8Array
        const pdf = await pdfjsLib.getDocument({ data }).promise; // Pass Uint8Array
        let content = '';
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            content += textContent.items.map(item => item.str).join(' ');
        }
        content = content.toLowerCase();

        const maliciousPatterns = [
            /javascript:/i,
            /eval\(/i,
            /exec\(/i,
            /<script>/i,
            /app\.alert\(/i,
            /on(click|load|submit|mouse|key)/i,
            /data:/i,
            /vbscript:/i,
            /expression\(/i,
        ];

        for (const pattern of maliciousPatterns) {
            if (pattern.test(content)) {
                return { isMalicious: true, message: 'PDF contains potentially malicious content, including JavaScript or event handlers' };
            }
        }

        const jsActions = await pdf.getJSActions();
        if (jsActions || content.includes('/js') || content.includes('/javascript')) {
            return { isMalicious: true, message: 'PDF contains embedded JavaScript or suspicious streams' };
        }

        return { isMalicious: false };
    } catch (error) {
        console.error('Error parsing PDF:', error);
        return { isMalicious: true, message: 'Error parsing PDF, rejected for safety' };
    }
};

export const createInternship = [
    body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 3, max: 30 }).withMessage('Name must be 3-30 characters long')
    .matches(/^[A-Za-z\s]+$/).withMessage('Name can only contain letters and spaces'),
    body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format'),
    body('phoneCountryCode')
    .trim()
    .notEmpty().withMessage('Phone country code is required')
    .custom(async(value) => {
        const countryCodes = await getCountryCodes();
        if (!countryCodes.some(c => c.code === value)) {
            throw new Error('Invalid phone country code');
        }
        return true;
    }),
    body('phoneNo')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .custom(async(value, { req }) => {
        if (!await validatePhoneNumber(value, req.body.phoneCountryCode)) {
            const countryCodes = await getCountryCodes();
            const selectedCountry = countryCodes.find(c => c.code === req.body.phoneCountryCode) || { phoneLength: 10, country: 'Unknown' };
            throw new Error(`Phone number must be ${selectedCountry.phoneLength} digits and valid for ${selectedCountry.country}`);
        }
        return true;
    }),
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
    body('hrCountryCode')
    .optional({ checkFalsy: true })
    .trim()
    .custom(async(value, { req }) => {
        if (value) {
            const countryCodes = await getCountryCodes();
            if (!countryCodes.some(c => c.code === value)) {
                throw new Error('Invalid HR country code');
            }
        }
        return true;
    }),
    body('hrContact')
    .optional({ checkFalsy: true })
    .trim()
    .custom(async(value, { req }) => {
        if (value && !await validatePhoneNumber(value, req.body.hrCountryCode)) {
            const countryCodes = await getCountryCodes();
            const selectedCountry = countryCodes.find(c => c.code === req.body.hrCountryCode) || { phoneLength: 10, country: 'Unknown' };
            throw new Error(`HR contact must be ${selectedCountry.phoneLength} digits and valid for ${selectedCountry.country}`);
        }
        return true;
    }),
    async(req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            console.log('Validation errors:', errors.array());
            if (req.file) {
                const filePath = path.join(__dirname, '..', 'Uploads', req.file.filename);
                if (fs.existsSync(filePath)) {
                    console.log(`Deleting invalid file: ${filePath}`);
                    fs.unlinkSync(filePath);
                }
            }
            return res.status(400).json({ errors: errors.array() });
        }

        try {
            if (!req.file) {
                return res.status(400).json({ errors: [{ msg: 'Resume is required', param: 'resume' }] });
            }

            const filePath = path.join(__dirname, '..', 'Uploads', req.file.filename);
            if (!fs.existsSync(filePath)) {
                console.error(`Uploaded file not found: ${filePath}`);
                return res.status(400).json({ errors: [{ msg: 'Uploaded file not found on server', param: 'resume' }] });
            }

            if (req.file.mimetype !== 'application/pdf') {
                console.log(`Invalid file type, deleting: ${filePath}`);
                fs.unlinkSync(filePath);
                return res.status(400).json({ errors: [{ msg: 'Only PDF files are allowed', param: 'resume' }] });
            }

            if (req.file.size > 10 * 1024 * 1024) {
                console.log(`File too large, deleting: ${filePath}`);
                fs.unlinkSync(filePath);
                return res.status(400).json({ errors: [{ msg: 'File size should not exceed 10MB', param: 'resume' }] });
            }

            // Check for malicious content in the PDF
            const pdfCheck = await checkPDFForMaliciousContent(filePath);
            if (pdfCheck.isMalicious) {
                console.log(`Malicious PDF detected, deleting: ${filePath}`);
                fs.unlinkSync(filePath);
                return res.status(400).json({ errors: [{ msg: pdfCheck.message, param: 'resume' }] });
            }

            let skills;
            if (typeof req.body.skills === 'string') {
                skills = JSON.parse(req.body.skills);
            } else if (Array.isArray(req.body.skills)) {
                skills = req.body.skills;
            }

            const sanitizedData = sanitizeObject({
                name: req.body.name,
                email: req.body.email,
                phoneNo: req.body.phoneNo,
                phoneCountryCode: req.body.phoneCountryCode,
                batch: parseInt(req.body.batch, 10),
                startYear: parseInt(req.body.startYear, 10),
                endYear: parseInt(req.body.endYear, 10),
                courseName: req.body.courseName,
                skills: skills,
                hrRound: req.body.hrRound,
                techRound: req.body.techRound,
                alignedInternship: req.body.alignedInternship,
                companyName: req.body.companyName,
                domain: req.body.domain,
                hrContact: req.body.hrContact || null,
                hrCountryCode: req.body.hrContact ? req.body.hrCountryCode : null,
                resume: filePath,
            });

            const internship = new Internship(sanitizedData);
            await internship.save();
            res.status(201).json({ message: 'Internship created successfully', internship });
        } catch (error) {
            if (req.file) {
                const filePath = path.join(__dirname, '..', 'Uploads', req.file.filename);
                if (fs.existsSync(filePath)) {
                    console.log(`Error occurred, deleting file: ${filePath}`);
                    fs.unlinkSync(filePath);
                }
            }
            console.error('Error creating internship:', error);
            res.status(500).json({ message: 'Server error', error: error.message });
        }
    },
];

export const getAllInternships = async(req, res) => {
    try {
        const internships = await Internship.find().sort({ createdAt: -1 });
        res.status(200).json(internships);
    } catch (error) {
        console.error('Error fetching internships:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export const getInternshipById = async(req, res) => {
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

export const updateInternship = [
    body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 3, max: 30 }).withMessage('Name must be 3-30 characters long')
    .matches(/^[A-Za-z\s]+$/).withMessage('Name can only contain letters and spaces'),
    body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format'),
    body('phoneCountryCode')
    .trim()
    .notEmpty().withMessage('Phone country code is required')
    .custom(async(value) => {
        const countryCodes = await getCountryCodes();
        if (!countryCodes.some(c => c.code === value)) {
            throw new Error('Invalid phone country code');
        }
        return true;
    }),
    body('phoneNo')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .custom(async(value, { req }) => {
        if (!await validatePhoneNumber(value, req.body.phoneCountryCode)) {
            const countryCodes = await getCountryCodes();
            const selectedCountry = countryCodes.find(c => c.code === req.body.phoneCountryCode) || { phoneLength: 10, country: 'Unknown' };
            throw new Error(`Phone number must be ${selectedCountry.phoneLength} digits and valid for ${selectedCountry.country}`);
        }
        return true;
    }),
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
    body('hrCountryCode')
    .optional({ checkFalsy: true })
    .trim()
    .custom(async(value, { req }) => {
        if (value) {
            const countryCodes = await getCountryCodes();
            if (!countryCodes.some(c => c.code === value)) {
                throw new Error('Invalid HR country code');
            }
        }
        return true;
    }),
    body('hrContact')
    .optional({ checkFalsy: true })
    .trim()
    .custom(async(value, { req }) => {
        if (value && !await validatePhoneNumber(value, req.body.hrCountryCode)) {
            const countryCodes = await getCountryCodes();
            const selectedCountry = countryCodes.find(c => c.code === req.body.hrCountryCode) || { phoneLength: 10, country: 'Unknown' };
            throw new Error(`HR contact must be ${selectedCountry.phoneLength} digits and valid for ${selectedCountry.country}`);
        }
        return true;
    }),
    async(req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            console.log('Validation errors:', errors.array());
            if (req.file) {
                const filePath = path.join(__dirname, '..', 'Uploads', req.file.filename);
                if (fs.existsSync(filePath)) {
                    console.log(`Deleting invalid file: ${filePath}`);
                    fs.unlinkSync(filePath);
                }
            }
            return res.status(400).json({ errors: errors.array() });
        }

        try {
            const internship = await Internship.findById(req.params.id);
            if (!internship) {
                if (req.file) {
                    const filePath = path.join(__dirname, '..', 'Uploads', req.file.filename);
                    if (fs.existsSync(filePath)) {
                        console.log(`Internship not found, deleting file: ${filePath}`);
                        fs.unlinkSync(filePath);
                    }
                }
                return res.status(404).json({ message: 'Internship not found' });
            }

            let resumePath = internship.resume;
            if (req.file) {
                const filePath = path.join(__dirname, '..', 'Uploads', req.file.filename);
                if (!fs.existsSync(filePath)) {
                    console.error(`Uploaded file not found: ${filePath}`);
                    return res.status(400).json({ errors: [{ msg: 'Uploaded file not found on server', param: 'resume' }] });
                }

                if (req.file.mimetype !== 'application/pdf') {
                    console.log(`Invalid file type, deleting: ${filePath}`);
                    fs.unlinkSync(filePath);
                    return res.status(400).json({ errors: [{ msg: 'Only PDF files are allowed', param: 'resume' }] });
                }

                if (req.file.size > 10 * 1024 * 1024) {
                    console.log(`File too large, deleting: ${filePath}`);
                    fs.unlinkSync(filePath);
                    return res.status(400).json({ errors: [{ msg: 'File size should not exceed 10MB', param: 'resume' }] });
                }

                // Check for malicious content in the PDF
                const pdfCheck = await checkPDFForMaliciousContent(filePath);
                if (pdfCheck.isMalicious) {
                    console.log(`Malicious PDF detected, deleting: ${filePath}`);
                    fs.unlinkSync(filePath);
                    return res.status(400).json({ errors: [{ msg: pdfCheck.message, param: 'resume' }] });
                }

                // Delete the old resume if it exists
                if (internship.resume && fs.existsSync(internship.resume)) {
                    console.log(`Deleting old resume: ${internship.resume}`);
                    fs.unlinkSync(internship.resume);
                }
                resumePath = filePath;
            }

            let skills;
            if (typeof req.body.skills === 'string') {
                skills = JSON.parse(req.body.skills);
            } else if (Array.isArray(req.body.skills)) {
                skills = req.body.skills;
            }

            const sanitizedData = sanitizeObject({
                name: req.body.name,
                email: req.body.email,
                phoneNo: req.body.phoneNo,
                phoneCountryCode: req.body.phoneCountryCode,
                batch: parseInt(req.body.batch, 10),
                startYear: parseInt(req.body.startYear, 10),
                endYear: parseInt(req.body.endYear, 10),
                courseName: req.body.courseName,
                skills: skills,
                hrRound: req.body.hrRound,
                techRound: req.body.techRound,
                alignedInternship: req.body.alignedInternship,
                companyName: req.body.companyName,
                domain: req.body.domain,
                hrContact: req.body.hrContact || null,
                hrCountryCode: req.body.hrContact ? req.body.hrCountryCode : null,
                resume: resumePath,
            });

            Object.assign(internship, sanitizedData);
            await internship.save();
            res.status(200).json({ message: 'Internship updated successfully', internship });
        } catch (error) {
            if (req.file) {
                const filePath = path.join(__dirname, '..', 'Uploads', req.file.filename);
                if (fs.existsSync(filePath)) {
                    console.log(`Error occurred, deleting file: ${filePath}`);
                    fs.unlinkSync(filePath);
                }
            }
            console.error('Error updating internship:', error);
            res.status(500).json({ message: 'Server error', error: error.message });
        }
    },
];

export const deleteInternship = async(req, res) => {
    try {
        const internship = await Internship.findById(req.params.id);
        if (!internship) {
            return res.status(404).json({ message: 'Internship not found' });
        }

        if (internship.resume && fs.existsSync(internship.resume)) {
            console.log(`Deleting resume: ${internship.resume}`);
            fs.unlinkSync(internship.resume);
        }

        await Internship.deleteOne({ _id: req.params.id });
        res.status(200).json({ message: 'Internship deleted successfully' });
    } catch (error) {
        console.error('Error deleting internship:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};