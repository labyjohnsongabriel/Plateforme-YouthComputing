// src/api/v1/routes/event.routes.js
import express from 'express';
const router = express.Router();
import * as eventController from '../controllers/event.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin, requireEditor } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import {
  createEventValidator,
  updateEventValidator,
  eventIdValidator,
} from '../validators/event.validator.js';

// Routes publiques
router.get('/', eventController.getEvents);
router.get('/upcoming', eventController.getUpcomingEvents);
router.get('/slug/:slug', eventController.getEventBySlug);
router.get('/:id', eventIdValidator, validate, eventController.getEventById);

// Routes protégées
router.use(authenticate);

router.post('/', requireEditor, createEventValidator, validate, eventController.createEvent);
router.put('/:id', requireEditor, updateEventValidator, validate, eventController.updateEvent);
router.delete('/:id', requireAdmin, eventIdValidator, validate, eventController.deleteEvent);
router.post('/:id/publish', requireEditor, eventIdValidator, validate, eventController.publishEvent);
router.post('/:id/unpublish', requireEditor, eventIdValidator, validate, eventController.unpublishEvent);
router.post('/:id/feature', requireEditor, eventIdValidator, validate, eventController.featureEvent);
router.post('/:id/unfeature', requireEditor, eventIdValidator, validate, eventController.unfeatureEvent);

export default router;