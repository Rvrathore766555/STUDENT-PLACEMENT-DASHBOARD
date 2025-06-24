const Role = require("../models/Role");
const Permission = require("../models/Permission");
const asyncHandler = require("express-async-handler");

// Create Role
const createRole = asyncHandler(async(req, res) => {
    const { name, email, password, status, permissions } = req.body;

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
        console.log("Received permission IDs:", permissions);

        const validPermissions = await Permission.find({ _id: { $in: permissions } });

        console.log("Found permissions:", validPermissions.map(p => p._id));

        if (validPermissions.length !== permissions.length) {
            res.status(400);
            throw new Error("One or more permission IDs are invalid or not found in the database");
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

    res.status(201).json({
        success: true,
        data: {
            id: role._id,
            name: role.name,
            email: role.email,
            status: role.status,
            permissions: permissionIds, // or send names if needed
        },
    });
});

// Get All Roles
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

// Update Role
const updateRole = asyncHandler(async(req, res) => {
    const { id } = req.params;
    const { name, email, password, status, permissions } = req.body;

    const role = await Role.findById(id);
    if (!role) {
        res.status(404);
        throw new Error("Role not found");
    }

    let permissionIds = role.permissions;

    if (permissions && permissions.length > 0) {
        console.log("Received permission IDs for update:", permissions);

        const validPermissions = await Permission.find({ _id: { $in: permissions } });

        console.log("Found permissions for update:", validPermissions.map(p => p._id));

        if (validPermissions.length !== permissions.length) {
            res.status(400);
            throw new Error("One or more permission IDs are invalid or not found in the database");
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
const deleteRole = asyncHandler(async(req, res) => {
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

module.exports = { createRole, getAllRoles, updateRole, deleteRole };