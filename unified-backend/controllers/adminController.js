const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');
const tokenManager = require('../utils/tokenManager'); // ✅ Correct name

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
            process.env.JWT_SECRET || 'your_jwt_secret', { expiresIn: '1m' }
        );

        // ✅ Step 5: Store token temporarily in memory
        tokenManager.addToken(token); // ✅ Correct function call

        // Step 6: Respond with token
        res.status(200).json({ token, message: 'Login successful' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};