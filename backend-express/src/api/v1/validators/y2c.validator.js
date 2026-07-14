import { body, param, query } from 'express-validator';

// ================= REGISTER Y2C =================
export const registerY2CValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),

  body('email')
    .trim()
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),

  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9+\-\s()]+$/)
    .withMessage('Invalid phone number format'),

  body('studentId')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Student ID too long'),

  body('institution')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Institution name too long'),

  body('field')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Field too long'),

  body('skills')
    .optional()
    .isArray()
    .withMessage('Skills must be an array'),

  body('bio')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Bio cannot exceed 500 characters'),
];

// ================= UPDATE Y2C =================
export const updateY2CValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid member ID'),

  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 }),

  body('email')
    .optional()
    .trim()
    .isEmail()
    .normalizeEmail(),

  body('status')
    .optional()
    .isIn(['actif', 'inactif', 'suspendu', 'en_attente'])
    .withMessage('Invalid status'),

  body('membershipFeePaid')
    .optional()
    .isBoolean()
    .withMessage('membershipFeePaid must be boolean'),
];

// ================= ID =================
export const y2cIdValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid member ID'),
];

// ================= LIST =================
export const listY2CMembersValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),

  query('status')
    .optional()
    .isIn(['actif', 'inactif', 'suspendu', 'en_attente']),

  query('search')
    .optional()
    .isString()
    .withMessage('Search term must be a string'),
];

// ================= ACTIVITY =================
export const activityValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid member ID'),

  body('activityName')
    .notEmpty()
    .withMessage('Activity name is required')
    .isIn([
      'team_set_up',
      '3s',
      'team_realize',
      'coffreday',
      'hack_a_town',
      'autre',
    ])
    .withMessage('Invalid activity name'),

  body('notes')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Notes too long'),
];