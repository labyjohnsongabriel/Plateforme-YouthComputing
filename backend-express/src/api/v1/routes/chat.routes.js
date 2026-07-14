// src/api/v1/routes/chat.routes.js
import express from 'express';
import {
  getConversation,
  sendMessage,
  markMessageAsRead,
  deleteMessage,
  getRecentConversations,
  getUnreadMessages,
  markAllMessagesAsRead
} from '../controllers/chat.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Toutes les routes nécessitent une authentification
router.use(authenticate);

// Routes principales
router.get('/conversations', getRecentConversations);
router.get('/unread', getUnreadMessages);
router.get('/:userId', getConversation);
router.post('/', sendMessage);

// Routes pour les actions
router.patch('/:id/read', markMessageAsRead);
router.patch('/:userId/read-all', markAllMessagesAsRead);
router.delete('/:id', deleteMessage);

export default router;