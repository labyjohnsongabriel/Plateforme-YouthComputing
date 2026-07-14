// src/api/v1/routes/notification.routes.js
import express from 'express';
import {
  getNotifications,
  getUnreadNotifications,
  createNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getNotificationStats
} from '../controllers/notification.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Toutes les routes nécessitent une authentification
router.use(authenticate);

// Routes principales
router.get('/', getNotifications);
router.get('/unread', getUnreadNotifications);
router.get('/stats', getNotificationStats);
router.post('/', createNotification);

// Routes pour les actions
router.patch('/read-all', markAllAsRead);
router.patch('/:id/read', markAsRead);
router.delete('/:id', deleteNotification);

export default router;