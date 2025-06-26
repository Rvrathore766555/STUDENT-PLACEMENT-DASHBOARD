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

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authorization token missing. Please login." });
  }

  const token = authHeader.split(" ")[1];
  console.log("Verifying token for path:", req.path, "Token:", token);

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your_jwt_secret");
    console.log("Decoded token:", decoded);

    if (!tokenManager.hasToken(token)) {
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
    console.log("Authenticated user:", req.user);

    // Exempt /refresh-token from permission checks, accounting for router mounting
    if (req.path === "/refresh-token" || req.path === "/api/roles/refresh-token") {
      console.log("Skipping permission check for /refresh-token");
      return next();
    }

    let requiredPermission = null;
    let requestedRoute = req.path.split("/")[2] || req.path.split("/")[1];
    if (req.path === "/api/roles/me" || req.path === "/me") {
      requestedRoute = "Role";
      requiredPermission = "Role:View";
    } else if (!requestedRoute) {
      requestedRoute = "students";
    }
    const action = methodToAction[req.method.toUpperCase()] || "Unknown";
    if (!requiredPermission) {
      requiredPermission = `${requestedRoute.charAt(0).toUpperCase() + requestedRoute.slice(1)}:${action}`;
    }
    console.log("Required permission:", requiredPermission);

    if (!req.user.role.permissions.includes(requiredPermission)) {
      return res.status(403).json({ message: `Access denied: You need ${requiredPermission} permission.` });
    }

    next();
  } catch (error) {
    console.error("Token verification failed:", error.message);
    return res.status(401).json({ message: "Invalid or expired token. Please login again." });
  }
};

const restrictTo = (...requiredPermissions) => {
  return (req, res, next) => {
    const userPermissions = req.user.role.permissions || [];
    const hasPermission = requiredPermissions.some((reqPerm) => userPermissions.includes(reqPerm));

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