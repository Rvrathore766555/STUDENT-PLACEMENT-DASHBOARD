const Role = require("../models/Role");
const bcrypt = require("bcryptjs");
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
    const existingRole = await Role.findOne({ email });
    if (existingRole) {
        res.status(400);
        throw new Error("Role with this email already exists");
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Check if permissions object has any non-empty arrays
    let cleanedPermissions = permissions || {};
    if (permissions) {
        cleanedPermissions = Object.fromEntries(
            Object.entries(permissions).filter(([_, perms]) => perms.length > 0)
        );
    }

    // Create new role
    const role = await Role.create({
        name,
        email,
        password: hashedPassword,
        status,
        permissions: cleanedPermissions,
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
    const roles = await Role.find().select("-password"); // Exclude password field
    res.status(200).json({
        success: true,
        data: roles.map(role => ({
            id: role._id,
            name: role.name,
            email: role.email,
            status: role.status,
            permissions: role.permissions,
        })),
    });
});

module.exports = { createRole, getAllRoles };