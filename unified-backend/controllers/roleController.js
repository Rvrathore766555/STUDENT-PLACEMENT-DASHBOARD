const Role = require("../models/Role");
const Permission = require("../models/Permission");
const jwt = require("jsonwebtoken");
const tokenManager = require("../utils/tokenManager");
const asyncHandler = require("express-async-handler");

// Role Login
const roleLogin = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    try {
        console.log("Login attempt with email:", email); // Debugging log

        const user = await Role.findOne({ email: email.toLowerCase() }).populate('permissions', 'name');
        if (!user) {
            console.log("User not found in Role for email:", email); // Debugging log
            return res.status(400).json({ message: "Invalid email or password" });
        }

        console.log("Role found:", user); // Debugging log

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            console.log("Password does not match for email:", email); // Debugging log
            return res.status(400).json({ message: "Invalid email or password" });
        }

        console.log("TOKEN_EXPIRY from .env:", process.env.TOKEN_EXPIRY);

        const expiresIn = process.env.TOKEN_EXPIRY ? parseInt(process.env.TOKEN_EXPIRY, 10) : "30m";
        console.log("expiresIn value:", expiresIn);

        const token = jwt.sign(
            { id: user._id, email: user.email, userType: "role" },
            process.env.JWT_SECRET || "your_jwt_secret",
            { expiresIn }
        );

        console.log("Generated Token:", token);

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET || "your_jwt_secret");
            console.log("Decoded Token:", decoded);
        } catch (error) {
            console.error("Token Verification Failed:", error.message);
        }

        tokenManager.addToken(token);

        const responseData = {
            token,
            message: "Login successful",
            user: {
                id: user._id,
                email: user.email,
                userType: "role",
                role: {
                    id: user._id,
                    name: user.name,
                    permissions: user.permissions.map(perm => perm.name),
                },
            },
        };

        res.status(200).json(responseData);
    } catch (error) {
        console.error("Login error:", error.message); // Debugging log
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// Refresh Token
const refreshToken = asyncHandler(async (req, res) => {
    try {
        const oldToken = req.headers.authorization.split(" ")[1];
        const userId = req.user.id;

        console.log("Refreshing token for userId:", userId); // Debugging log

        const user = await Role.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "Role not found" });
        }

        console.log("TOKEN_EXPIRY from .env:", process.env.TOKEN_EXPIRY);

        const expiresIn = process.env.TOKEN_EXPIRY ? parseInt(process.env.TOKEN_EXPIRY, 10) : "30m";
        console.log("expiresIn value:", expiresIn);

        const newToken = jwt.sign(
            { id: user._id, email: user.email, userType: "role" },
            process.env.JWT_SECRET || "your_jwt_secret",
            { expiresIn }
        );

        tokenManager.removeToken(oldToken);
        tokenManager.addToken(newToken);

        res.status(200).json({ token: newToken, message: "Session extended successfully" });
    } catch (error) {
        console.error("Refresh token error:", error.message); // Debugging log
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// Create Role
const createRole = asyncHandler(async (req, res) => {
    const { name, email, password, status, permissions } = req.body; // Changed permission_ids to permissions

    if (!name || !email || !password) {
        res.status(400);
        throw new Error("Name, email, and password are required");
    }

    const existingRole = await Role.findOne({ email: email.toLowerCase() });
    if (existingRole) {
        res.status(400);
        throw new Error("Role with this email already exists");
    }

    let permissionIds = [];

    if (permissions && permissions.length > 0) {
        console.log("Received permissions (names):", permissions);

        // Find permissions by name
        const validPermissions = await Permission.find({ name: { $in: permissions } });

        console.log("Found permissions by name:", validPermissions.map(p => p._id));

        if (validPermissions.length !== permissions.length) {
            res.status(400);
            throw new Error("One or more permission names are invalid or not found in the database");
        }

        permissionIds = validPermissions.map(perm => perm._id);
    }

    const role = await Role.create({
        name: name.toLowerCase(),
        email: email.toLowerCase(),
        password,
        status: status ? status.toLowerCase() : "active",
        permissions: permissionIds,
    });

    const populatedRole = await Role.findById(role._id).populate('permissions', 'name');

    res.status(201).json({
        success: true,
        data: {
            id: role._id,
            name: role.name,
            email: role.email,
            status: role.status,
            permissions: populatedRole.permissions.map(perm => perm.name),
        },
    });
});

// Get Current User Data
const getCurrentUser = asyncHandler(async (req, res) => {
    console.log("Fetching current user data for:", req.user.email); // Debugging log
    res.status(200).json({
        success: true,
        user: {
            id: req.user.id,
            email: req.user.email,
            role: {
                id: req.user.role.id,
                name: req.user.role.name,
                permissions: req.user.role.permissions,
            },
        },
    });
});

// Get All Roles
const getAllRoles = asyncHandler(async (req, res) => {
    const roles = await Role.find().select("-password").populate('permissions', 'name');
    res.status(200).json({
        success: true,
        data: roles.map(role => ({
            id: role._id,
            name: role.name,
            email: role.email,
            status: role.status,
            permissions: role.permissions.map(perm => perm.name),
        })),
    });
});

// Update Role
const updateRole = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, email, password, status, permissions } = req.body; // Changed permission_ids to permissions

    const role = await Role.findById(id);
    if (!role) {
        res.status(404);
        throw new Error("Role not found");
    }

    let permissionIds = role.permissions;

    if (permissions && permissions.length > 0) {
        console.log("Received permissions (names):", permissions);

        // Find permissions by name
        const validPermissions = await Permission.find({ name: { $in: permissions } });

        console.log("Found permissions by name:", validPermissions.map(p => p._id));

        if (validPermissions.length !== permissions.length) {
            res.status(400);
            throw new Error("One or more permission names are invalid or not found in the database");
        }

        permissionIds = validPermissions.map(perm => perm._id);
    }

    role.name = name ? name.toLowerCase() : role.name;
    role.email = email ? email.toLowerCase() : role.email;
    role.status = status ? status.toLowerCase() : role.status;
    role.permissions = permissionIds;

    if (password) {
        role.password = password;
    }

    await role.save();

    const updatedRole = await Role.findById(id).populate('permissions', 'name');
    res.status(200).json({
        success: true,
        data: {
            id: updatedRole._id,
            name: updatedRole.name,
            email: updatedRole.email,
            status: updatedRole.status,
            permissions: updatedRole.permissions.map(perm => perm.name),
        },
    });
});

// Delete Role
const deleteRole = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const role = await Role.findById(id);
    if (!role) {
        res.status(404);
        throw new Error("Role not found");
    }
    await role.deleteOne();
    res.status(200).json({
        success: true,
        message: "Role deleted successfully",
    });
});

module.exports = { roleLogin, refreshToken, createRole, getCurrentUser, getAllRoles, updateRole, deleteRole };