import { body, param, query } from 'express-validator';
import UserModel from '../models/User.model.js';

// ⚠️ adapte selon ton export réel du model
const ROLES = UserModel.ROLES || {
  USER: 'user',
  ADMIN: 'admin',
  EDITOR: 'editor',
};

// ================= UPDATE USER =================
export const updateUserValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid user ID'),

  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),

  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),

  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),

  body('role')
    .optional()
    .isIn(Object.values(ROLES))
    .withMessage('Invalid role'),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be boolean'),

  body('preferences')
    .optional()
    .isObject()
    .withMessage('Preferences must be an object'),
];

// ================= USER ID =================
export const userIdValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid user ID'),
];

// ================= UPDATE ROLE =================
export const updateRoleValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid user ID'),

  body('role')
    .notEmpty()
    .withMessage('Role is required')
    .isIn(Object.values(ROLES))
    .withMessage('Invalid role'),
];

// ================= LIST USERS =================
export const listUsersValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),

  query('role')
    .optional()
    .isIn(Object.values(ROLES))
    .withMessage('Invalid role'),

  query('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be boolean'),

  query('search')
    .optional()
    .isString()
    .withMessage('Search term must be a string'),
];