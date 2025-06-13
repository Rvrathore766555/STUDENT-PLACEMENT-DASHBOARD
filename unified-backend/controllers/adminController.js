const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');
const tokenManager = require('../utils/tokenManager');

// ✅ Admin Login Controller
exports.adminLogin = async(req, res) => {
    const { email, password } = req.body;

    try {
        // ✅ Step 1: Only allow SUPER_ADMIN to login
        if (email !== process.env.SUPER_ADMIN_EMAIL) {
            return res.status(403).json({ message: 'You are not authorized to login' });
        }

        // Step 2: Check admin exists
        const admin = await Admin.findOne({ email });
        if (!admin) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        // Step 3: Check password
        const isMatch = await admin.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        // Step 4: Generate JWT token
        const token = jwt.sign({ id: admin._id, email: admin.email },
            process.env.JWT_SECRET || 'your_jwt_secret', { expiresIn: process.env.TOKEN_EXPIRY || '30m' }
        );

        // ✅ Step 5: Store token temporarily in memory
        tokenManager.addToken(token);

        // Step 6: Respond with token
        res.status(200).json({ token, message: 'Login successful' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// ✅ Refresh Token Controller
exports.refreshToken = async(req, res) => {
    try {
        // Step 1: Get the current token from request (already verified by authMiddleware)
        const oldToken = req.headers.authorization.split(' ')[1];
        const adminId = req.admin.id;

        // Step 2: Fetch admin data
        const admin = await Admin.findById(adminId);
        if (!admin) {
            return res.status(404).json({ message: 'Admin not found' });
        }

        // Step 3: Generate new token
        const newToken = jwt.sign({ id: admin._id, email: admin.email },
            process.env.JWT_SECRET || 'your_jwt_secret', { expiresIn: process.env.TOKEN_EXPIRY || '30m' }
        );

        // Step 4: Remove old token and add new token to tokenManager
        tokenManager.removeToken(oldToken);
        tokenManager.addToken(newToken);

        // Step 5: Respond with new token
        res.status(200).json({ token: newToken, message: 'Session extended successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};