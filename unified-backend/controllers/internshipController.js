const multer = require('multer');
const path = require('path');
const Internship = require('../models/Internship');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ 
    storage,
    fileFilter: (req, file, cb) => {
        if (file.mimetype !== 'application/pdf') {
            return cb(new Error('Only PDF files are allowed'));
        }
        if (file.size > 10 * 1024 * 1024) {
            return cb(new Error('File size must not exceed 10MB'));
        }
        cb(null, true);
    }
}).single('resume');

// Get all internships
exports.getAllInternships = async (req, res, next) => {
    try {
        const internships = await Internship.find().sort({ createdAt: -1 });
        res.status(200).json({ data: internships });
    } catch (error) {
        console.error('Error fetching internships:', error);
        next(error);
    }
};

// Create a new internship
exports.createInternship = async (req, res, next) => {
    upload(req, res, async (err) => {
        if (err) {
            console.error('Multer error:', err);
            return res.status(400).json({ error: err.message });
        }
        try {
            const {
                name, email, phoneNo, batch, startYear, endYear, courseName,
                skills, hrRound, techRound, alignedInternship, companyName, domain, hrContact
            } = req.body;

            // Log incoming request body for debugging
            console.log('Request body:', req.body);
            console.log('Uploaded file:', req.file);

            // Parse skills if it's a string (from JSON.stringify in frontend)
            let parsedSkills = skills;
            if (typeof skills === 'string') {
                try {
                    parsedSkills = JSON.parse(skills);
                } catch (parseError) {
                    console.error('Skills parse error:', parseError);
                    return res.status(400).json({ error: 'Invalid skills format' });
                }
            }

            // Validate required fields
            if (!name || !email || !phoneNo || !batch || !startYear || !endYear || 
                !courseName || !parsedSkills || !hrRound || !techRound || 
                !alignedInternship || !companyName || !domain || !req.file) {
                console.error('Missing fields:', { name, email, phoneNo, batch, startYear, endYear, courseName, skills: parsedSkills, hrRound, techRound, alignedInternship, companyName, domain });
                return res.status(400).json({ error: 'All required fields must be provided' });
            }

            // Additional validation for data types and values
            if (!/^[A-Za-z\s]+$/.test(name) || name.length < 3 || name.length > 50) {
                return res.status(400).json({ error: 'Invalid name: must be 3-50 characters, letters and spaces only' });
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                return res.status(400).json({ error: 'Invalid email format' });
            }
            if (!/^\d{10}$/.test(phoneNo)) {
                return res.status(400).json({ error: 'Phone number must be 10 digits' });
            }
            const batchNum = Number(batch);
            const startYearNum = Number(startYear);
            const endYearNum = Number(endYear);
            if (isNaN(batchNum) || isNaN(startYearNum) || isNaN(endYearNum)) {
                return res.status(400).json({ error: 'Batch and years must be valid numbers' });
            }
            if (startYearNum < 2000 || startYearNum > 2030 || endYearNum < 2000 || endYearNum > 2030) {
                return res.status(400).json({ error: 'Years must be between 2000 and 2030' });
            }
            if (endYearNum <= startYearNum) {
                return res.status(400).json({ error: 'End year must be greater than start year' });
            }
            if (!Array.isArray(parsedSkills) || parsedSkills.length === 0) {
                return res.status(400).json({ error: 'At least one skill is required' });
            }
            if (!['Yes', 'No'].includes(hrRound) || !['Yes', 'No'].includes(techRound)) {
                return res.status(400).json({ error: 'HR and Tech Round must be "Yes" or "No"' });
            }
            if (!/^[A-Za-z\s]{3,64}$/.test(courseName)) {
                return res.status(400).json({ error: 'Course name must be 3-64 characters, letters and spaces only' });
            }
            if (!/^[A-Za-z\s]{3,64}$/.test(alignedInternship)) {
                return res.status(400).json({ error: 'Internship name must be 3-64 characters, letters and spaces only' });
            }
            if (!/^[A-Za-z\s]{3,64}$/.test(companyName)) {
                return res.status(400).json({ error: 'Company name must be 3-64 characters, letters and spaces only' });
            }
            if (!/^[A-Za-z\s]{3,64}$/.test(domain)) {
                return res.status(400).json({ error: 'Domain must be 3-64 characters, letters and spaces only' });
            }
            if (hrContact && !/^\d{10}$/.test(hrContact)) {
                return res.status(400).json({ error: 'HR contact must be a 10-digit number if provided' });
            }

            const internshipData = {
                name: name.trim(),
                email: email.trim(),
                phoneNo: phoneNo.trim(),
                batch: batchNum,
                startYear: startYearNum,
                endYear: endYearNum,
                courseName: courseName.trim(),
                skills: parsedSkills,
                resume: req.file.path,
                hrRound,
                techRound,
                alignedInternship: alignedInternship.trim(),
                companyName: companyName.trim(),
                domain: domain.trim(),
                hrContact: hrContact ? hrContact.trim() : null
            };

            const internship = new Internship(internshipData);
            await internship.save();
            res.status(201).json({ message: 'Internship created successfully', data: internship });
        } catch (error) {
            console.error('Error saving internship:', error);
            next(error);
        }
    });
};

// Update an internship
exports.updateInternship = async (req, res, next) => {
    upload(req, res, async (err) => {
        if (err) {
            console.error('Multer error:', err);
            return res.status(400).json({ error: err.message });
        }
        try {
            const { id } = req.params;
            const {
                name, email, phoneNo, batch, startYear, endYear, courseName,
                skills, hrRound, techRound, alignedInternship, companyName, domain, hrContact
            } = req.body;

            // Log incoming request body for debugging
            console.log('Request body:', req.body);
            console.log('Uploaded file:', req.file);

            // Find existing internship
            const internship = await Internship.findById(id);
            if (!internship) {
                return res.status(404).json({ error: 'Internship not found' });
            }

            // Parse skills if it's a string
            let parsedSkills = skills;
            if (typeof skills === 'string') {
                try {
                    parsedSkills = JSON.parse(skills);
                } catch (parseError) {
                    console.error('Skills parse error:', parseError);
                    return res.status(400).json({ error: 'Invalid skills format' });
                }
            }

            // Validation for provided fields
            if (name && (!/^[A-Za-z\s]+$/.test(name) || name.length < 3 || name.length > 50)) {
                return res.status(400).json({ error: 'Invalid name: must be 3-50 characters, letters and spaces only' });
            }
            if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                return res.status(400).json({ error: 'Invalid email format' });
            }
            if (phoneNo && !/^\d{10}$/.test(phoneNo)) {
                return res.status(400).json({ error: 'Phone number must be 10 digits' });
            }
            const batchNum = batch ? Number(batch) : undefined;
            const startYearNum = startYear ? Number(startYear) : undefined;
            const endYearNum = endYear ? Number(endYear) : undefined;
            if ((batch && isNaN(batchNum)) || (startYear && isNaN(startYearNum)) || (endYear && isNaN(endYearNum))) {
                return res.status(400).json({ error: 'Batch and years must be valid numbers' });
            }
            if ((startYearNum && (startYearNum < 2000 || startYearNum > 2030)) || (endYearNum && (endYearNum < 2000 || endYearNum > 2030))) {
                return res.status(400).json({ error: 'Years must be between 2000 and 2030' });
            }
            if (endYearNum && startYearNum && endYearNum <= startYearNum) {
                return res.status(400).json({ error: 'End year must be greater than start year' });
            }
            if (parsedSkills && (!Array.isArray(parsedSkills) || parsedSkills.length === 0)) {
                return res.status(400).json({ error: 'At least one skill is required' });
            }
            if (hrRound && !['Yes', 'No'].includes(hrRound)) {
                return res.status(400).json({ error: 'HR Round must be "Yes" or "No"' });
            }
            if (techRound && !['Yes', 'No'].includes(techRound)) {
                return res.status(400).json({ error: 'Tech Round must be "Yes" or "No"' });
            }
            if (courseName && !/^[A-Za-z\s]{3,64}$/.test(courseName)) {
                return res.status(400).json({ error: 'Course name must be 3-64 characters, letters and spaces only' });
            }
            if (alignedInternship && !/^[A-Za-z\s]{3,64}$/.test(alignedInternship)) {
                return res.status(400).json({ error: 'Internship name must be 3-64 characters, letters and spaces only' });
            }
            if (companyName && !/^[A-Za-z\s]{3,64}$/.test(companyName)) {
                return res.status(400).json({ error: 'Company name must be 3-64 characters, letters and spaces only' });
            }
            if (domain && !/^[A-Za-z\s]{3,64}$/.test(domain)) {
                return res.status(400).json({ error: 'Domain must be 3-64 characters, letters and spaces only' });
            }
            if (hrContact && !/^\d{10}$/.test(hrContact)) {
                return res.status(400).json({ error: 'HR contact must be a 10-digit number if provided' });
            }

            // Update fields only if provided
            const updatedData = {
                name: name ? name.trim() : internship.name,
                email: email ? email.trim() : internship.email,
                phoneNo: phoneNo ? phoneNo.trim() : internship.phoneNo,
                batch: batchNum !== undefined ? batchNum : internship.batch,
                startYear: startYearNum !== undefined ? startYearNum : internship.startYear,
                endYear: endYearNum !== undefined ? endYearNum : internship.endYear,
                courseName: courseName ? courseName.trim() : internship.courseName,
                skills: parsedSkills || internship.skills,
                resume: req.file ? req.file.path : internship.resume,
                hrRound: hrRound || internship.hrRound,
                techRound: techRound || internship.techRound,
                alignedInternship: alignedInternship ? alignedInternship.trim() : internship.alignedInternship,
                companyName: companyName ? companyName.trim() : internship.companyName,
                domain: domain ? domain.trim() : internship.domain,
                hrContact: hrContact ? hrContact.trim() : internship.hrContact
            };

            const updatedInternship = await Internship.findByIdAndUpdate(id, updatedData, { new: true, runValidators: true });
            if (!updatedInternship) {
                return res.status(404).json({ error: 'Internship not found' });
            }
            res.status(200).json({ message: 'Internship updated successfully', data: updatedInternship });
        } catch (error) {
            console.error('Error updating internship:', error);
            res.status(500).json({ error: 'Failed to update internship' });
        }
    });
};

// Delete an internship
exports.deleteInternship = async (req, res, next) => {
    try {
        const { id } = req.params;
        const internship = await Internship.findByIdAndDelete(id);
        if (!internship) {
            return res.status(404).json({ error: 'Internship not found' });
        }
        res.status(200).json({ message: 'Internship deleted successfully' });
    } catch (error) {
        console.error('Error deleting internship:', error);
        res.status(500).json({ error: 'Failed to delete internship' });
    }
};