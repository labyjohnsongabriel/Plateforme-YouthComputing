import { body, param, query } from 'express-validator';

// ================= CREATE =================
export const createFormationValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ max: 150 }).withMessage('Title too long'),

  body('description')
    .notEmpty().withMessage('Description is required'),

  body('shortDescription')
    .optional()
    .isLength({ max: 300 }).withMessage('Short description too long'),

  body('level')
    .isIn(['debutant', 'intermediaire', 'avance', 'expert'])
    .withMessage('Invalid level'),

  body('category')
    .isIn([
      'programmation',
      'design',
      'bureautique',
      'reseaux',
      'securite',
      'data',
      'mobile',
      'web',
      'autre'
    ])
    .withMessage('Invalid category'),

  body('duration.value')
    .optional()
    .isNumeric().withMessage('Duration value must be a number'),

  body('duration.unit')
    .optional()
    .isIn(['heures', 'jours', 'semaines'])
    .withMessage('Invalid duration unit'),

  body('price.amount')
    .optional()
    .isNumeric().withMessage('Price must be a number'),

  body('price.isFree')
    .optional()
    .isBoolean().withMessage('isFree must be boolean'),

  body('maxParticipants')
    .optional()
    .isInt({ min: 1, max: 500 })
    .withMessage('Max participants must be between 1 and 500'),
];

// ================= UPDATE =================
export const updateFormationValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid formation ID'),

  body('title')
    .optional()
    .trim()
    .isLength({ max: 150 }),

  body('description')
    .optional(),

  body('shortDescription')
    .optional()
    .isLength({ max: 300 }),

  body('level')
    .optional()
    .isIn(['debutant', 'intermediaire', 'avance', 'expert']),

  body('category')
    .optional()
    .isIn([
      'programmation',
      'design',
      'bureautique',
      'reseaux',
      'securite',
      'data',
      'mobile',
      'web',
      'autre'
    ]),
];

// ================= ID =================
export const formationIdValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid formation ID'),
];

// ================= LIST =================
export const listFormationsValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),

  query('category')
    .optional()
    .isString(),

  query('level')
    .optional()
    .isIn(['debutant', 'intermediaire', 'avance', 'expert']),
];