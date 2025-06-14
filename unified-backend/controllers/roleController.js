const Role = require("../models/Role");
const bcrypt = require("bcryptjs");
const asyncHandler = require("express-async-handler");

// Create a new role
const createRole = asyncHandler(async(req, res) => {
    const { name, email, password, status } = req.body;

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

    // Create new role
    const role = await Role.create({
        name,
        email,
        password: hashedPassword,
        status,
    });

    res.status(201).json({
        success: true,
        data: {
            id: role._id,
            name: role.name,
            email: role.email,
            status: role.status,
        },
    });
});

module.exports = { createRole };