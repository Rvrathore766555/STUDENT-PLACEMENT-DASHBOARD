import express from 'express';
import { createPermission, getAllPermissions, getPermissionById } from '../controllers/permissionController.js';

const router = express.Router();

router
  .route('/')
  .post(createPermission)
  .get(getAllPermissions);

router
  .route('/:id')
  .get(getPermissionById);

export default router;