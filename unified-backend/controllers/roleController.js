// roleController.js
import Role from '../models/Role.js';
import Permission from '../models/Permission.js';
import jwt from 'jsonwebtoken';
import { addToken, removeToken } from '../utils/tokenManager.js';
import asyncHandler from 'express-async-handler';
import axios from 'axios'; // Import axios for making HTTP requests

export const roleLogin = asyncHandler(async (req, res) => {
  const { email, password, recaptchaToken } = req.body; // Destructure recaptchaToken from the request body

  // 1. reCAPTCHA Verification
  if (!recaptchaToken) {
    return res.status(400).json({ message: 'reCAPTCHA token is missing.' });
  }

  try {
    const response = await axios.post(
      `https://www.google.com/recaptcha/api/siteverify?secret=${process.env.RECAPTCHA_SECRET_KEY}&response=${recaptchaToken}`
    );

    const { success, score } = response.data;

    if (!success || score < 0.5) { // Adjust score threshold as needed (0.0 to 1.0)
      console.error('reCAPTCHA verification failed:', response.data);
      return res.status(400).json({ message: 'reCAPTCHA verification failed. Please try again.' });
    }
  } catch (error) {
    console.error('Error verifying reCAPTCHA:', error);
    return res.status(500).json({ message: 'Internal server error during reCAPTCHA verification.' });
  }

  // Rest of your login logic (existing code)
  const user = await Role.findOne({ email: email.toLowerCase() }).populate('permissions', 'name');
  if (!user) {
    return res.status(400).json({ message: 'Invalid email or password' });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(400).json({ message: 'Invalid email or password' });
  }

  const expiresIn = process.env.TOKEN_EXPIRY ? parseInt(process.env.TOKEN_EXPIRY, 10) : '30m';
  const token = jwt.sign(
    { id: user._id, email: user.email, userType: 'role' },
    process.env.JWT_SECRET || 'your_jwt_secret',
    { expiresIn }
  );
  const refreshToken = jwt.sign(
    { id: user._id, email: user.email, userType: 'role' },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || 'your_jwt_secret',
    { expiresIn: '7d' }
  );

  addToken(token);
  addToken(refreshToken);

  res.status(200).json({
    token,
    refreshToken,
    user: {
      id: user._id,
      email: user.email,
      userType: 'role',
      role: {
        id: user._id,
        name: user.name,
        permissions: user.permissions.map((perm) => perm.name),
      },
    },
  });
});

export const refreshToken = asyncHandler(async (req, res) => {
  const oldToken = req.headers.authorization?.split(' ')[1];
  const userId = req.user.id;

  const user = await Role.findById(userId);
  if (!user) {
    return res.status(404).json({ message: 'Role not found' });
  }

  const expiresIn = process.env.TOKEN_EXPIRY ? parseInt(process.env.TOKEN_EXPIRY, 10) : '30m';
  const newToken = jwt.sign(
    { id: user._id, email: user.email, userType: 'role' },
    process.env.JWT_SECRET || 'your_jwt_secret',
    { expiresIn }
  );

  removeToken(oldToken);
  addToken(newToken);

  res.status(200).json({ token: newToken });
});

export const createRole = asyncHandler(async (req, res) => {
  const { name, email, password, status, permissions } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Name, email, and password are required');
  }

  const existingRole = await Role.findOne({ email: email.toLowerCase() });
  if (existingRole) {
    res.status(400);
    throw new Error('Role with this email already exists');
  }

  let permissionIds = [];

  if (permissions?.length) {
    const validPermissions = await Permission.find({ name: { $in: permissions } });

    if (validPermissions.length !== permissions.length) {
      res.status(400);
      throw new Error('One or more permission names are invalid or not found');
    }

    permissionIds = validPermissions.map((perm) => perm._id);
  }

  const role = await Role.create({
    name: name.toLowerCase(),
    email: email.toLowerCase(),
    password,
    status: status ? status.toLowerCase() : 'active',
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
      permissions: populatedRole.permissions.map((perm) => perm.name),
    },
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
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

export const getAllRoles = asyncHandler(async (req, res) => {
  const roles = await Role.find().select('-password').populate('permissions', 'name');
  res.status(200).json({
    success: true,
    data: roles.map((role) => ({
      id: role._id,
      name: role.name,
      email: role.email,
      status: role.status,
      permissions: role.permissions.map((perm) => perm.name),
    })),
  });
});

export const updateRole = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, email, password, status, permissions } = req.body;

  const role = await Role.findById(id);
  if (!role) {
    res.status(404);
    throw new Error('Role not found');
  }

  let permissionIds = role.permissions;

  if (permissions?.length) {
    const validPermissions = await Permission.find({ name: { $in: permissions } });

    if (validPermissions.length !== permissions.length) {
      res.status(400);
      throw new Error('One or more permission names are invalid or not found');
    }

    permissionIds = validPermissions.map((perm) => perm._id);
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
      permissions: updatedRole.permissions.map((perm) => perm.name),
    },
  });
});

export const deleteRole = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const role = await Role.findById(id);
  if (!role) {
    res.status(404);
    throw new Error('Role not found');
  }

  await role.deleteOne();

  res.status(200).json({
    success: true,
  });
});