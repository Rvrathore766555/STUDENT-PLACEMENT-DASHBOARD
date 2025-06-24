const Permission = require("../models/Permission");
const asyncHandler = require("express-async-handler");

// Create a new permission
const createPermission = asyncHandler(async (req, res) => {
  const { name, description, resource, action } = req.body;

  if (!name || !description || !resource || !action) {
    res.status(400);
    throw new Error("Name, description, resource, and action are required");
  }

  const existingPermission = await Permission.findOne({ name });
  if (existingPermission) {
    res.status(400);
    throw new Error("Permission with this name already exists");
  }

  const permission = await Permission.create({
    name,
    description,
    resource,
    action,
  });

  res.status(201).json({
    success: true,
    data: {
      id: permission._id,
      name: permission.name,
      description: permission.description,
      resource: permission.resource,
      action: permission.action,
    },
  });
});

// Get all permissions
const getAllPermissions = asyncHandler(async (req, res) => {
  const permissions = await Permission.find().select("-__v");
  res.status(200).json({
    success: true,
    data: permissions.map(permission => ({
      id: permission._id,
      name: permission.name,
      description: permission.description,
      resource: permission.resource,
      action: permission.action,
    })),
  });
});

// Get permission by ID
const getPermissionById = asyncHandler(async (req, res) => {
  const permission = await Permission.findById(req.params.id).select("-__v");

  if (!permission) {
    res.status(404);
    throw new Error("Permission not found");
  }

  res.status(200).json({
    success: true,
    data: {
      id: permission._id,
      name: permission.name,
      description: permission.description,
      resource: permission.resource,
      action: permission.action,
    },
  });
});

module.exports = { createPermission, getAllPermissions, getPermissionById };