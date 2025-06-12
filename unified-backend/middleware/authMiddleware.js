// middleware/authMiddleware.js

const jwt = require('jsonwebtoken');
const tokenManager = require('../utils/tokenManager');

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    // 🔴 Step 1: Token missing
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Authorization token missing. Please login.' });
    }

    const token = authHeader.split(' ')[1];

    try {
        // 🟢 Step 2: Verify JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');

        // 🟡 Step 3: Check if token is still in server memory
        if (!tokenManager.hasToken(token)) {
            return res.status(401).json({ message: 'Session expired. Please login again.' });
        }

        // 🟢 Step 4: Attach decoded admin info to request object
        req.admin = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token. Please login again.' });
    }
};

module.exports = authMiddleware;