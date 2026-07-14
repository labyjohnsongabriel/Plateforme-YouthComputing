// src/api/v1/routes/formation.routes.js
import express from 'express';
const router = express.Router();
import * as formationController from '../controllers/formation.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin, requireEditor } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import {
  createFormationValidator,
  updateFormationValidator, 
  formationIdValidator,
  listFormationsValidator,
} from '../validators/formation.validator.js';

// ─── ROUTES PUBLIQUES ──────────────────────────────────────────────────────

/**
 * GET /api/v1/formations
 * Récupérer toutes les formations (public)
 */
router.get('/', listFormationsValidator, validate, formationController.getFormations);

/**
 * GET /api/v1/formations/featured
 * Récupérer les formations en vedette (public)
 */
router.get('/featured', formationController.getFeaturedFormations);

/**
 * GET /api/v1/formations/categories
 * Récupérer les catégories (public)
 */
router.get('/categories', formationController.getFormationCategories);

/**
 * GET /api/v1/formations/slug/:slug
 * Récupérer une formation par slug (public)
 */
router.get('/slug/:slug', formationController.getFormationBySlug);

/**
 * GET /api/v1/formations/:id
 * Récupérer une formation par ID (public)
 */
router.get('/:id', formationIdValidator, validate, formationController.getFormationById);

/**
 * GET /api/v1/formations/:id/sessions
 * Récupérer les sessions d'une formation (public)
 */
router.get('/:id/sessions', formationController.getFormationSessions);

/**
 * GET /api/v1/formations/check-slug
 * Vérifier la disponibilité d'un slug (public)
 */
router.get('/check-slug', formationController.checkSlugAvailability);

// ─── ROUTES PROTÉGÉES (authentification requise) ──────────────────────────

/**
 * POST /api/v1/formations
 * Créer une formation (editor+)
 */
router.post(
    '/',
    authenticate,
    requireEditor,
    createFormationValidator,
    validate,
    formationController.createFormation
);

/**
 * PUT /api/v1/formations/:id
 * Mettre à jour une formation (editor+)
 */
router.put(
    '/:id',
    authenticate,
    requireEditor,
    updateFormationValidator,
    validate,
    formationController.updateFormation
);

/**
 * DELETE /api/v1/formations/:id
 * Supprimer une formation (admin uniquement)
 */
router.delete(
    '/:id',
    authenticate,
    requireAdmin,
    formationIdValidator,
    validate,
    formationController.deleteFormation
);

/**
 * PATCH /api/v1/formations/:id/publish
 * Publier/Dépublier une formation (editor+)
 */
router.patch(
    '/:id/publish',
    authenticate,
    requireEditor,
    formationIdValidator,
    validate,
    formationController.togglePublish
);

/**
 * PATCH /api/v1/formations/:id/feature
 * Mettre en avant une formation (editor+)
 */
router.patch(
    '/:id/feature',
    authenticate,
    requireEditor,
    formationIdValidator,
    validate,
    formationController.toggleFeature
);

/**
 * GET /api/v1/formations/:id/statistics
 * Statistiques d'une formation (editor+)
 */
router.get(
    '/:id/statistics',
    authenticate,
    requireEditor,
    formationIdValidator,
    validate,
    formationController.getFormationStatistics
);

/**
 * GET /api/v1/formations/:id/students
 * Récupérer les étudiants d'une formation (admin uniquement)
 */
router.get(
    '/:id/students',
    authenticate,
    requireAdmin,
    formationIdValidator,
    validate,
    formationController.getFormationStudents
);

export default router;