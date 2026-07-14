// src/api/v1/routes/y2c.routes.js
import express from 'express';
const router = express.Router();
import * as y2cController from '../controllers/y2c.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { registerY2CValidator, updateY2CValidator } from '../validators/y2c.validator.js';

// Public routes
router.post('/register', registerY2CValidator, validate, y2cController.registerMember);
router.get('/events/upcoming', y2cController.getUpcomingEvents);

// Protected routes
router.use(authenticate);

router.get('/', requireAdmin, y2cController.getMembers);
router.get('/stats', requireAdmin, y2cController.getMemberStats);
router.get('/:id', requireAdmin, y2cController.getMemberById);
router.get('/:id/badge', requireAdmin, y2cController.getMemberBadge);
router.put('/:id', requireAdmin, updateY2CValidator, validate, y2cController.updateMember);
router.delete('/:id', requireAdmin, y2cController.deleteMember);
router.post('/:id/validate', requireAdmin, y2cController.validateMember);
router.post('/:id/payment', requireAdmin, y2cController.recordPayment);
router.post('/:id/activity', requireAdmin, y2cController.addActivityParticipation);

export default router;