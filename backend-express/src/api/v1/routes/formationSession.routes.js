// src/api/v1/routes/formationSession.routes.js
import express from 'express';
const router = express.Router();
import * as sessionController from '../controllers/formationSession.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireEditor, requireAdmin } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { body, param, query } from 'express-validator';

// ─── VALIDATEURS ──────────────────────────────────────────────────────────

const createSessionValidator = [
    body('formation')
        .notEmpty().withMessage('La formation est requise')
        .isMongoId().withMessage('ID de formation invalide'),
    
    body('startDate')
        .notEmpty().withMessage('La date de début est requise')
        .isISO8601().withMessage('Format de date invalide'),
    
    body('endDate')
        .notEmpty().withMessage('La date de fin est requise')
        .isISO8601().withMessage('Format de date invalide')
        .custom((value, { req }) => {
            if (new Date(value) <= new Date(req.body.startDate)) {
                throw new Error('La date de fin doit être postérieure à la date de début');
            }
            return true;
        }),
    
    body('maxParticipants')
        .optional()
        .isInt({ min: 1, max: 500 }).withMessage('Le nombre de participants doit être entre 1 et 500'),
    
    body('location.type')
        .optional()
        .isIn(['physique', 'en_ligne', 'hybride']).withMessage('Type de lieu invalide'),
    
    body('location.address')
        .optional()
        .isString(),
    
    body('location.city')
        .optional()
        .isString(),
    
    body('location.onlineLink')
        .optional()
        .isURL().withMessage('Lien en ligne invalide'),
    
    body('instructor')
        .optional()
        .isMongoId().withMessage('ID de formateur invalide'),
    
    body('notes')
        .optional()
        .isString(),
];

const updateSessionValidator = [
    param('id').isMongoId().withMessage('ID de session invalide'),
    
    body('startDate')
        .optional()
        .isISO8601().withMessage('Format de date invalide'),
    
    body('endDate')
        .optional()
        .isISO8601().withMessage('Format de date invalide')
        .custom((value, { req }) => {
            if (value && req.body.startDate && new Date(value) <= new Date(req.body.startDate)) {
                throw new Error('La date de fin doit être postérieure à la date de début');
            }
            return true;
        }),
    
    body('maxParticipants')
        .optional()
        .isInt({ min: 1, max: 500 }).withMessage('Le nombre de participants doit être entre 1 et 500'),
    
    body('status')
        .optional()
        .isIn(['planifiee', 'en_cours', 'terminee', 'annulee', 'complete']).withMessage('Statut invalide'),
];

const sessionIdValidator = [
    param('id').isMongoId().withMessage('ID de session invalide'),
];

const listSessionsValidator = [
    query('page')
        .optional()
        .isInt({ min: 1 }).withMessage('La page doit être un nombre positif'),
    
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 }).withMessage('La limite doit être entre 1 et 100'),
    
    query('formationId')
        .optional()
        .isMongoId().withMessage('ID de formation invalide'),
    
    query('status')
        .optional()
        .isIn(['planifiee', 'en_cours', 'terminee', 'annulee', 'complete']).withMessage('Statut invalide'),
    
    query('upcoming')
        .optional()
        .isBoolean().withMessage('upcoming doit être un booléen'),
];

const registrationValidator = [
    param('id').isMongoId().withMessage('ID de session invalide'),
    body('userName')
        .notEmpty().withMessage('Le nom est requis')
        .isString().withMessage('Le nom doit être une chaîne de caractères')
        .isLength({ min: 2, max: 100 }).withMessage('Le nom doit contenir entre 2 et 100 caractères'),
    
    body('userEmail')
        .notEmpty().withMessage('L\'email est requis')
        .isEmail().withMessage('Email invalide'),
    
    body('userPhone')
        .optional()
        .isString().withMessage('Le téléphone doit être une chaîne de caractères'),
    
    body('motivation')
        .optional()
        .isString().withMessage('La motivation doit être une chaîne de caractères')
        .isLength({ max: 1000 }).withMessage('La motivation ne peut pas dépasser 1000 caractères'),
];

const registrationIdValidator = [
    param('id').isMongoId().withMessage('ID de session invalide'),
    param('registrationId').isMongoId().withMessage('ID d\'inscription invalide'),
];

const updateRegistrationStatusValidator = [
    ...registrationIdValidator,
    body('status')
        .isIn(['en_attente', 'confirme', 'annule', 'liste_attente', 'absent', 'complete'])
        .withMessage('Statut invalide'),
    body('notes')
        .optional()
        .isString().withMessage('Les notes doivent être une chaîne de caractères'),
];

// ─── ROUTES PUBLIQUES ──────────────────────────────────────────────────────

/**
 * GET /api/v1/sessions
 * Récupérer toutes les sessions (public)
 */
router.get('/', listSessionsValidator, validate, sessionController.getSessions);

/**
 * GET /api/v1/sessions/statistics
 * Statistiques globales (public)
 */
router.get('/statistics', sessionController.getSessionStatistics);

/**
 * GET /api/v1/sessions/upcoming
 * Sessions à venir (public)
 */
router.get('/upcoming', sessionController.getUpcomingSessions);

/**
 * GET /api/v1/sessions/:id
 * Récupérer une session par ID (public)
 */
router.get('/:id', sessionIdValidator, validate, sessionController.getSessionById);

// ─── ROUTES PROTÉGÉES (authentification requise) ──────────────────────────

router.use(authenticate);

/**
 * POST /api/v1/sessions
 * Créer une session (editor+)
 */
router.post(
    '/',
    requireEditor,
    createSessionValidator,
    validate,
    sessionController.createSession
);

/**
 * PUT /api/v1/sessions/:id
 * Mettre à jour une session (editor+)
 */
router.put(
    '/:id',
    requireEditor,
    updateSessionValidator,
    validate,
    sessionController.updateSession
);

/**
 * DELETE /api/v1/sessions/:id
 * Supprimer une session (admin uniquement)
 */
router.delete(
    '/:id',
    requireAdmin,
    sessionIdValidator,
    validate,
    sessionController.deleteSession
);

/**
 * PATCH /api/v1/sessions/:id/status
 * Changer le statut d'une session (editor+)
 */
router.patch(
    '/:id/status',
    requireEditor,
    [
        ...sessionIdValidator,
        body('status')
            .isIn(['planifiee', 'en_cours', 'terminee', 'annulee', 'complete'])
            .withMessage('Statut invalide'),
        body('reason')
            .optional()
            .isString().withMessage('La raison doit être une chaîne de caractères')
    ],
    validate,
    sessionController.updateSessionStatus
);

/**
 * GET /api/v1/sessions/:id/registrations
 * Récupérer les inscriptions d'une session (editor+)
 */
router.get(
    '/:id/registrations',
    requireEditor,
    sessionIdValidator,
    validate,
    sessionController.getSessionRegistrations
);

/**
 * POST /api/v1/sessions/:id/register
 * Inscrire un participant à une session (public avec validation)
 */
router.post(
    '/:id/register',
    registrationValidator,
    validate,
    sessionController.registerToSession
);

/**
 * PATCH /api/v1/sessions/:id/registrations/:registrationId
 * Mettre à jour le statut d'une inscription (editor+)
 */
router.patch(
    '/:id/registrations/:registrationId',
    requireEditor,
    updateRegistrationStatusValidator,
    validate,
    sessionController.updateRegistrationStatus
);

/**
 * DELETE /api/v1/sessions/:id/registrations/:registrationId
 * Supprimer une inscription (admin uniquement)
 */
router.delete(
    '/:id/registrations/:registrationId',
    requireAdmin,
    registrationIdValidator,
    validate,
    sessionController.deleteRegistration
);

export default router;