// src/api/v1/routes/testimonial.routes.js
import express from 'express';
const router = express.Router();
import * as testimonialController from '../controllers/testimonial.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin, requireEditor } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { body, param, query } from 'express-validator';

const createTestimonialValidator = [
    body('author')
        .notEmpty().withMessage("L'auteur est requis")
        .trim()
        .isLength({ max: 100 }).withMessage("L'auteur ne peut pas dépasser 100 caractères"),
    body('role')
        .notEmpty().withMessage("La fonction est requise")
        .trim()
        .isLength({ max: 100 }).withMessage("La fonction ne peut pas dépasser 100 caractères"),
    body('content')
        .notEmpty().withMessage("Le témoignage est requis")
        .trim()
        .isLength({ max: 2000 }).withMessage("Le témoignage ne peut pas dépasser 2000 caractères"),
    body('rating')
        .optional()
        .isInt({ min: 1, max: 5 }).withMessage("La note doit être entre 1 et 5"),
    body('company')
        .optional()
        .trim(),
    body('avatar')
        .optional()
        .isURL().withMessage("L'avatar doit être une URL valide"),
    body('isPublished')
        .optional()
        .isBoolean(),
    body('isFeatured')
        .optional()
        .isBoolean(),
];

const updateTestimonialValidator = [
    param('id').isMongoId().withMessage('ID invalide'),
    body('author').optional().trim(),
    body('role').optional().trim(),
    body('content').optional().trim(),
    body('rating').optional().isInt({ min: 1, max: 5 }),
    body('company').optional().trim(),
    body('avatar').optional().isURL(),
];

const idValidator = [
    param('id').isMongoId().withMessage('ID invalide'),
];

// Routes publiques
router.get('/', testimonialController.getTestimonials);
router.get('/featured', testimonialController.getFeaturedTestimonials);
router.get('/:id', idValidator, validate, testimonialController.getTestimonialById);

// Routes protégées
router.use(authenticate);

router.post('/', requireEditor, createTestimonialValidator, validate, testimonialController.createTestimonial);
router.put('/:id', requireEditor, updateTestimonialValidator, validate, testimonialController.updateTestimonial);
router.delete('/:id', requireAdmin, idValidator, validate, testimonialController.deleteTestimonial);
router.patch('/:id/publish', requireEditor, idValidator, validate, testimonialController.togglePublish);
router.patch('/:id/feature', requireEditor, idValidator, validate, testimonialController.toggleFeature);

export default router;