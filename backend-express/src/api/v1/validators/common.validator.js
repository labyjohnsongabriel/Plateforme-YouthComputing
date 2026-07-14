import { query, param } from 'express-validator';

// ================= PAGINATION =================
export const paginationValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer')
    .toInt(),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),
];

// ================= ID PARAM =================
export const idParamValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid ID format'),
];

// ================= SEARCH =================
export const searchValidator = [
  query('search')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Search term must be at least 2 characters'),

  query('sortBy')
    .optional()
    .isString()
    .withMessage('Sort field must be a string'),

  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc'),
];

// ================= DATE RANGE =================
export const dateRangeValidator = [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid start date format'),

  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid end date format')
    .custom((endDate, { req }) => {
      if (
        req.query.startDate &&
        endDate &&
        new Date(endDate) < new Date(req.query.startDate)
      ) {
        throw new Error('End date must be after start date');
      }
      return true;
    }),
];

// ================= EXPORT =================
export const exportValidator = [
  query('format')
    .optional()
    .isIn(['csv', 'excel', 'pdf'])
    .withMessage('Format must be csv, excel, or pdf'),

  query('fields')
    .optional()
    .isString()
    .withMessage('Fields must be a comma-separated string'),
];