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

// Add /api/roles prefix is handled in server.js, so keep routes relative
router.post('/login', roleLogin);
router.post('/refresh-token', authMiddleware, refreshToken);
router.post('/', authMiddleware, restrictTo('Role:Create'), createRole);
router.get('/me', authMiddleware, getCurrentUser);
router.get('/', authMiddleware, restrictTo('Role:View'), getAllRoles);
router.put('/:id', authMiddleware, updateRole);
router.delete('/:id', authMiddleware, restrictTo('Role:Delete'), deleteRole);

export default router;