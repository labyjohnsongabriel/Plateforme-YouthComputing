import express from 'express';
const router = express.Router();

import * as contactController from '../controllers/contact.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { contactMessageValidator } from '../validators/contact.validator.js';
import { contactLimiter } from '../middlewares/rateLimit.middleware.js'; // ✅ CORRIGÉ

// ================= ROUTES =================
router.post(
  '/',
  contactLimiter,
  contactMessageValidator,
  validate,
  contactController.sendMessage
);

router.get('/', authenticate, requireAdmin, contactController.getMessages);

router.get('/:id', authenticate, requireAdmin, contactController.getMessage);

router.patch('/:id/read', authenticate, requireAdmin, contactController.markAsRead);

router.patch('/:id/reply', authenticate, requireAdmin, contactController.replyToMessage);

router.delete('/:id', authenticate, requireAdmin, contactController.deleteMessage);


export default router;