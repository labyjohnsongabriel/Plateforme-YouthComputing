// src/api/v1/validators/event.validator.js
import { body, param, query } from 'express-validator';

export const createEventValidator = [
  body('title').notEmpty().withMessage('Le titre est requis').trim(),
  body('description').notEmpty().withMessage('La description est requise'),
  body('eventType').notEmpty().withMessage('Le type d\'événement est requis'),
  body('startDatetime').notEmpty().withMessage('La date de début est requise').isISO8601(),
  body('endDatetime').notEmpty().withMessage('La date de fin est requise').isISO8601(),
];

export const updateEventValidator = [
  param('id').isMongoId().withMessage('ID invalide'),
  body('title').optional().trim(),
  body('description').optional(),
];

export const eventIdValidator = [
  param('id').isMongoId().withMessage('ID invalide'),
];

export const listEventsValidator = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
];