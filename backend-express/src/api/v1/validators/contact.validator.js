import { body } from 'express-validator';

// ================= CONTACT MESSAGE =================
export const contactMessageValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 100 })
    .withMessage('Name too long'),

  body('email')
    .trim()
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),

  body('phone')
    .optional()
    .trim(),

  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required')
    .isLength({ max: 200 })
    .withMessage('Subject too long'),

  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ max: 2000 })
    .withMessage('Message too long'),

  body('category')
    .optional()
    .isIn([
      'general',
      'formation',
      'partenariat',
      'presse',
      'technique',
      'autre',
    ])
    .withMessage('Invalid category'),
];