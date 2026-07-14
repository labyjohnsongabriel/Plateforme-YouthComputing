import { body, param, query } from 'express-validator';

// ================= CREATE ARTICLE =================
export const createArticleValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),

  body('content')
    .notEmpty()
    .withMessage('Content is required'),

  body('excerpt')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Excerpt cannot exceed 500 characters'),

  body('category')
    .isIn([
      'actualite',
      'evenement',
      'ressource',
      'tutoriel',
      'annonce',
      'formation',
      'communaute',
      'autre'
    ])
    .withMessage('Invalid category'),

  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),

  body('isPublished')
    .optional()
    .isBoolean()
    .withMessage('isPublished must be boolean'),

  body('isFeatured')
    .optional()
    .isBoolean()
    .withMessage('isFeatured must be boolean'),
];

// ================= UPDATE ARTICLE =================
export const updateArticleValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid article ID'),

  body('title')
    .optional()
    .trim()
    .isLength({ max: 200 }),

  body('category')
    .optional()
    .isIn([
      'actualite',
      'evenement',
      'ressource',
      'tutoriel',
      'annonce',
      'formation',
      'communaute',
      'autre'
    ]),

  body('isPublished')
    .optional()
    .isBoolean(),

  body('isFeatured')
    .optional()
    .isBoolean(),
];

// ================= ID VALIDATOR =================
export const articleIdValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid article ID'),
];

// ================= LIST VALIDATOR =================
export const listArticlesValidator = [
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

  query('tag')
    .optional()
    .isString(),

  query('search')
    .optional()
    .isString(),

  query('sort')
    .optional()
    .isIn(['createdAt', 'publishedAt', 'views', 'title'])
    .withMessage('Invalid sort field'),
];