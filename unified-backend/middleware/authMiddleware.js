const jwt = require("jsonwebtoken");
const Role = require("../models/Role");
const tokenManager = require("../utils/tokenManager");

const methodToAction = {
    GET: "View",
    POST: "Create",
    PUT: "Update",
    PATCH: "Update",
    DELETE: "Delete",
};

// Mapping of route segments to permission resources
const routeToResource = {
    "placements": "PlacementDetail",
    "students": "StudentDetail",
    "performance": "Performance",
    "internships": "Internship",
    "finials": "FinalRecord",
    "roles": "Role",
    "permissions": "Permission",
};

const authMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Authorization token missing. Please login." });
    }

    const token = authHeader.split(" ")[1];
    console.log("Verifying token for path:", req.path, "Token:", token.substring(0, 10) + "...");

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "your_jwt_secret");
        console.log("Decoded token:", decoded);

        if (!tokenManager.hasToken(token)) {
            console.log("Token not found in tokenManager");
            return res.status(401).json({ message: "Session expired. Please login again." });
        }

        const role = await Role.findOne({ email: decoded.email }).populate("permissions", "name");
        if (!role) {
            return res.status(404).json({ message: "Role not found" });
        }

        req.user = {
            id: role._id,
            email: role.email,
            role: {
                id: role._id,
                name: role.name,
                permissions: role.permissions.map((perm) => perm.name),
            },
        };
        console.log("Authenticated user permissions:", req.user.role.permissions);

        // Skip permission check for superadmin_admin role
        if (req.user.role.name === "superadmin_admin") {
            console.log("Super admin detected, skipping permission check for path:", req.path);
            return next();
        }

        // Skip permission check for root path
        if (req.path === "/") {
            console.log("Root path / pe permission check skip kar raha hoon");
            return next();
        }

        // Skip permission check for refresh-token routes
        if (req.path === "/refresh-token" || req.path === "/api/roles/refresh-token") {
            console.log("Skipping permission check for /refresh-token");
            return next();
        }

        let requiredPermission = null;
        let requestedRoute = req.path.split("/")[2] || req.path.split("/")[1];

        // Ensure /api/roles/:id routes use "Role" as the resource, regardless of method
        if (req.path.startsWith("/api/roles/") && req.path.split("/")[2]?.match(/^[0-9a-fA-F]{24}$/)) {
            requestedRoute = "Role"; // Explicitly set to "Role" to avoid using ID
        } else if (req.path === "/api/roles/me" || req.path === "/me") {
            requestedRoute = "Role";
            requiredPermission = "Role:View";
        } else if (req.path.startsWith("/api/roles") && req.method.toUpperCase() === "POST") {
            requiredPermission = "Role:Create";
        } else if (!requestedRoute) {
            requestedRoute = "students"; // Default fallback
        }

        const action = methodToAction[req.method.toUpperCase()] || "Unknown";

        // Map the requested route to the correct resource
        const resource = routeToResource[requestedRoute] || requestedRoute.charAt(0).toUpperCase() + requestedRoute.slice(1);

        if (!requiredPermission) {
            requiredPermission = `${resource}:${action}`;
        }

        console.log("Required permission for path", req.path, ":", requiredPermission);

        // Safeguard: Prevent role ID from being used as permission name
        if (requiredPermission.match(/^[0-9a-fA-F]{24}:[A-Za-z]+$/)) {
            console.error("Invalid permission format detected:", requiredPermission);
            requiredPermission = `Role:${action}`; // Fallback to correct permission
        }

        if (!req.user.role.permissions.includes(requiredPermission)) {
            return res.status(403).json({
                message: `Access denied: You need ${requiredPermission} permission.`,
            });
        }

        next();
    } catch (error) {
        console.error("Token verification failed:", error.message, "Stack:", error.stack);
        return res.status(401).json({
            message: "Invalid or expired token. Please login again.",
        });
    }
};

const restrictTo = (...requiredPermissions) => {
    return (req, res, next) => {
        const userPermissions = req.user.role.permissions || [];
        const hasPermission = requiredPermissions.some((reqPerm) =>
            userPermissions.includes(reqPerm)
        );

        if (!hasPermission) {
            const errorMessage = `Access denied: You need one of the following permissions: ${requiredPermissions.join(", ")}`;
            console.log("Permission denied for user:", req.user.email, "Required:", requiredPermissions);
            return res.status(403).json({ message: errorMessage });
        }

        console.log("Permission granted for user:", req.user.email, "Required:", requiredPermissions);
        next();
    };
};

module.exports = { authMiddleware, restrictTo };