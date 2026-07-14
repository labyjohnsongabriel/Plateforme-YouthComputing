// src/api/v1/routes/activity.routes.js
import express from 'express';
const router = express.Router();
import {
  getActivities,
  getActivityById,
  createActivity,
  updateActivity,
  deleteActivity,
  updateActivityStatus,
  togglePublish,
} from '../controllers/activity.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/role.middleware.js';

// Routes publiques (lecture seule)
router.get('/', getActivities);
router.get('/:id', getActivityById);

// Routes protégées
router.use(authenticate);

// Routes admin
router.post('/', requireAdmin, createActivity);
router.put('/:id', requireAdmin, updateActivity);
router.delete('/:id', requireAdmin, deleteActivity);
router.patch('/:id/status', requireAdmin, updateActivityStatus);
router.patch('/:id/publish', requireAdmin, togglePublish);

export default router;