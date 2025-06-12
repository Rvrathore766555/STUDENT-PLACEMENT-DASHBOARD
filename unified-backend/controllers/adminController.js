const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');

// ✅ Admin Login Controller
exports.adminLogin = async(req, res) => {
    const { email, password } = req.body;

    try {
        // ✅ Step 1: Check if this is the Super Admin email
        if (email !== process.env.SUPER_ADMIN_EMAIL) {
            return res.status(403).json({ message: 'You are not authorized to login' });
        }

        // Step 2: Find the admin
        const admin = await Admin.findOne({ email });
        if (!admin) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        // Step 3: Match password
        const isMatch = await admin.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        // Step 4: Generate token
        const token = jwt.sign({ id: admin._id, email: admin.email },
            process.env.JWT_SECRET || 'your_jwt_secret', { expiresIn: '1h' }
        );

        // Step 5: Send success response
        res.status(200).json({ token, message: 'Login successful' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// ✅ Admin Register Controller (No changes)
exports.adminRegister = async(req, res) => {
    const { email, password } = req.body;

    try {
        const existingAdmin = await Admin.findOne({ email });
        if (existingAdmin) {
            return res.status(400).json({ message: 'Admin with this email already exists' });
        }

        const admin = new Admin({ email, password });
        await admin.save();

        res.status(201).json({ message: 'Admin registered successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};