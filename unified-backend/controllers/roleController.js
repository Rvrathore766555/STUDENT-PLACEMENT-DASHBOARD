// roleController.js
const Role = require("../models/Role");
const Permission = require("../models/Permission");
const asyncHandler = require("express-async-handler");

// Create a new role
const createRole = asyncHandler(async(req, res) => {
    const { name, email, password, status, permissions } = req.body;

    // Log incoming data for debugging
    console.log("Incoming request body:", req.body);

    // Validate input
    if (!name || !email || !password) {
        res.status(400);
        throw new Error("Name, email, and password are required");
    }

    // Check if role with the same email already exists
    const existingRole = await Role.findOne({ email: email.toLowerCase() });
    if (existingRole) {
        res.status(400);
        throw new Error("Role with this email already exists");
    }

    // Validate permissions exist
    const validPermissions = await Permission.find({ _id: { $in: permissions } });
    if (validPermissions.length !== permissions.length) {
        res.status(400);
        throw new Error("One or more permission IDs are invalid");
    }

    // Create new role
    const role = await Role.create({
        name: name.toLowerCase(),
        email: email.toLowerCase(),
        password,
        status,
        permissions: permissions || [],
    });

    // Log the created role for debugging
    console.log("Created role:", role);

    res.status(201).json({
        success: true,
        data: {
            id: role._id,
            name: role.name,
            email: role.email,
            status: role.status,
            permissions: role.permissions,
        },
    });
});

// Get all roles
const getAllRoles = asyncHandler(async(req, res) => {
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

module.exports = { createRole, getAllRoles };