const jwt = require("jsonwebtoken");
const Role = require("../models/Role");
const tokenManager = require("../utils/tokenManager");

// 🔒 Main Authentication Middleware
const authMiddleware = async(req, res, next) => {
    const authHeader = req.headers.authorization;

    // 🔴 Step 1: Check if token is missing
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Authorization token missing. Please login." });
    }

    const token = authHeader.split(" ")[1];
    console.log("Verifying token:", token); // Debugging log

    try {
        // 🟢 Step 2: Verify JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "your_jwt_secret");
        console.log("Decoded token:", decoded); // Debugging log

        // 🟡 Step 3: Check if token is still in server memory
        if (!tokenManager.hasToken(token)) {
            return res.status(401).json({ message: "Session expired. Please login again." });
        }

        // 🟢 Step 4: Fetch role from database
        const role = await Role.findById(decoded.id);
        if (!role) {
            return res.status(404).json({ message: "Role not found" });
        }

        // 🟢 Step 5: Attach role info to request object
        req.user = {
            id: role._id,
            email: role.email,
            role: {
                id: role._id,
                name: role.name,
                permissions: role.permissions,
            },
        };
        console.log("Authenticated user:", req.user); // Debugging log

        next();
    } catch (error) {
        console.error("Token verification failed:", error.message); // Debugging log
        return res.status(401).json({ message: "Invalid or expired token. Please login again." });
    }
};

// 🔒 Restrict Access Based on Permissions
const restrictTo = (...requiredPermissions) => {
    return (req, res, next) => {
        const userPermissions = req.user.role.permissions || {};
        let hasPermission = false;

        // Check if user has any of the required permissions
        requiredPermissions.forEach((requiredPerm) => {
            const [category, action] = requiredPerm.split(":");
            if (userPermissions[category] && userPermissions[category].includes(action)) {
                hasPermission = true;
            }
        });

        if (!hasPermission) {
            const errorMessage = `Access denied: You need one of the following permissions: ${requiredPermissions.join(", ")}`;
            console.log("Permission denied for user:", req.user.email, "Required:", requiredPermissions); // Debugging log
            return res.status(403).json({ message: errorMessage });
        }

        console.log("Permission granted for user:", req.user.email, "Required:", requiredPermissions); // Debugging log
        next();
    };
};

module.exports = { authMiddleware, restrictTo };