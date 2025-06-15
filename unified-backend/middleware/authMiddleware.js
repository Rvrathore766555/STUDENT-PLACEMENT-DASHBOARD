const jwt = require("jsonwebtoken");
const Role = require("../models/Role");


// 🔒 Main Authentication Middleware
const authMiddleware = async(req, res, next) => {
    const authHeader = req.headers.authorization;

    // 🔴 Step 1: Check if token is missing
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Authorization token missing. Please login." });
    }

    const token = authHeader.split(" ")[1];

    try {
        // 🟢 Step 2: Verify JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "your_jwt_secret_12345");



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

        next();
    } catch (error) {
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
            return res.status(403).json({ message: "You do not have permission to perform this action" });
        }

        next();
    };
};

module.exports = { authMiddleware, restrictTo };