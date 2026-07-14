// src/api/v1/routes/partner.routes.js
import express from 'express';
import { partnerController } from '../controllers/partner.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { body, param, query } from 'express-validator';

const router = express.Router();

// ─── ROUTES PUBLIQUES ──────────────────────────────────────────────────────

/**
 * GET /api/v1/partners/active
 * Récupérer tous les partenaires actifs
 */
router.get(
    '/active',
    query('limit').optional().isInt({ min: 1, max: 100 }),
    partnerController.getActivePartners
);

/**
 * GET /api/v1/partners/featured
 * Récupérer les partenaires mis en avant
 */
router.get(
    '/featured',
    partnerController.getFeaturedPartners
);

// ─── ROUTES PROTÉGÉES ──────────────────────────────────────────────────────

// Appliquer l'authentification à toutes les routes suivantes
router.use(authenticate);

/**
 * GET /api/v1/partners/stats
 * Obtenir les statistiques des partenaires
 */
router.get('/stats', partnerController.getStats);

/**
 * GET /api/v1/partners
 * Récupérer tous les partenaires avec filtres
 */
router.get(
    '/',
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('search').optional().isString(),
    query('type').optional().isString(),
    query('isActive').optional().isBoolean(),
    query('isFeatured').optional().isBoolean(),
    partnerController.getPartners
);

/**
 * GET /api/v1/partners/:id
 * Récupérer un partenaire par ID
 */
router.get(
    '/:id',
    param('id').isMongoId(),
    partnerController.getPartnerById
);

/**
 * POST /api/v1/partners
 * Créer un nouveau partenaire
 */
router.post(
    '/',
    validate([
        body('name').notEmpty().withMessage('Le nom est requis'),
        body('type').isIn(['financier', 'technique', 'institutionnel', 'mediatique', 'formation', 'recherche'])
            .withMessage('Type de partenaire invalide'),
        body('description').notEmpty().withMessage('La description est requise'),
        body('email').optional().isEmail().withMessage('Email invalide'),
        body('website').optional().isURL().withMessage('URL invalide')
    ]),
    partnerController.createPartner
);

/**
 * PUT /api/v1/partners/:id
 * Mettre à jour un partenaire
 */
router.put(
    '/:id',
    param('id').isMongoId(),
    validate([
        body('name').optional().notEmpty().withMessage('Le nom est requis'),
        body('type').optional().isIn(['financier', 'technique', 'institutionnel', 'mediatique', 'formation', 'recherche'])
            .withMessage('Type de partenaire invalide'),
        body('email').optional().isEmail().withMessage('Email invalide'),
        body('website').optional().isURL().withMessage('URL invalide')
    ]),
    partnerController.updatePartner
);

/**
 * DELETE /api/v1/partners/:id
 * Supprimer un partenaire
 */
router.delete(
    '/:id',
    param('id').isMongoId(),
    partnerController.deletePartner
);

/**
 * PATCH /api/v1/partners/:id/toggle-active
 * Activer/Désactiver un partenaire
 */
router.patch(
    '/:id/toggle-active',
    param('id').isMongoId(),
    partnerController.toggleActive
);

/**
 * PATCH /api/v1/partners/:id/toggle-featured
 * Mettre en avant/Retirer de la une
 */
router.patch(
    '/:id/toggle-featured',
    param('id').isMongoId(),
    partnerController.toggleFeatured
);

/**
 * PATCH /api/v1/partners/:id/order
 * Mettre à jour l'ordre d'affichage
 */
router.patch(
    '/:id/order',
    param('id').isMongoId(),
    validate([
        body('order').isInt({ min: 0 }).withMessage("L'ordre doit être un nombre positif")
    ]),
    partnerController.updateOrder
);

export default router;