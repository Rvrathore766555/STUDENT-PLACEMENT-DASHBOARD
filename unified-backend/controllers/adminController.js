const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');

// ✅ Admin Login Controller
exports.adminLogin = async(req, res) => {
    const { email, password } = req.body;

    try {
        // Check if admin exists
        const admin = await Admin.findOne({ email });
        if (!admin) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        // Compare password
        const isMatch = await admin.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        // ✅ Generate JWT token with admin email
        const token = jwt.sign({ id: admin._id, email: admin.email }, // 👈 This includes email
            process.env.JWT_SECRET || 'your_jwt_secret', { expiresIn: '1h' }
        );

        // ✅ Send token
        res.status(200).json({ token, message: 'Login successful' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// ✅ Admin Register Controller
exports.adminRegister = async(req, res) => {
    const { email, password } = req.body;

    try {
        // Check if admin already exists
        const existingAdmin = await Admin.findOne({ email });
        if (existingAdmin) {
            return res.status(400).json({ message: 'Admin with this email already exists' });
        }

        // Create new admin
        const admin = new Admin({ email, password });
        await admin.save();

        res.status(201).json({ message: 'Admin registered successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};