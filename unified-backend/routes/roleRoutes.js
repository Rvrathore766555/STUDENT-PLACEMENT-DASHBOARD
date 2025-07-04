import express from 'express';
import {
  roleLogin,
  refreshToken,
  createRole,
  getCurrentUser,
  getAllRoles,
  updateRole,
  deleteRole
} from '../controllers/roleController.js';
import { authMiddleware, restrictTo } from '../middleware/authMiddleware.js';

const router = express.Router();

// Routes
router.post('/login', roleLogin);
router.post('/refresh-token', authMiddleware, refreshToken);
router.post('/', authMiddleware, restrictTo('Role:Create'), createRole);
router.get('/me', authMiddleware, getCurrentUser);
router.get('/', authMiddleware, restrictTo('Role:View'), getAllRoles);
router.put('/:id', authMiddleware, updateRole); // Update without restrictTo as per your original code
router.delete('/:id', authMiddleware, restrictTo('Role:Delete'), deleteRole);

export default router;