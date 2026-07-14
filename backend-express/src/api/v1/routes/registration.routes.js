import express from 'express';
const router = express.Router();
import * as registrationController from '../controllers/registration.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin, requireEditor } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { body, param, query } from 'express-validator';

// ================= VALIDATEURS =================

const createRegistrationValidator = [
    body('session')
        .notEmpty().withMessage('La session est requise')
        .isMongoId().withMessage('ID de session invalide'),
    body('userName')
        .notEmpty().withMessage('Le nom est requis')
        .trim()
        .isLength({ min: 2, max: 100 }).withMessage('Le nom doit contenir entre 2 et 100 caractères'),
    body('userEmail')
        .notEmpty().withMessage('L\'email est requis')
        .isEmail().withMessage('Email invalide')
        .normalizeEmail(),
    body('userPhone')
        .optional()
        .trim(),
    body('motivation')
        .optional()
        .isLength({ max: 1000 }).withMessage('La motivation ne peut pas dépasser 1000 caractères'),
];

const updateRegistrationValidator = [
    param('id').isMongoId().withMessage('ID invalide'),
    body('status')
        .optional()
        .isIn(['en_attente', 'confirme', 'annule', 'liste_attente', 'absent', 'complete'])
        .withMessage('Statut invalide'),
    body('paymentStatus')
        .optional()
        .isIn(['non_requis', 'en_attente', 'paye', 'rembourse', 'echoue'])
        .withMessage('Statut de paiement invalide'),
    body('paymentMethod')
        .optional()
        .isIn(['mobile_money', 'bank_transfer', 'cash', 'card', 'orange_money', 'mvola'])
        .withMessage('Mode de paiement invalide'),
    body('notes')
        .optional()
        .isString(),
];

const idValidator = [
    param('id').isMongoId().withMessage('ID invalide'),
];

const paymentValidator = [
    param('id').isMongoId().withMessage('ID invalide'),
    body('paymentMethod')
        .notEmpty().withMessage('Le mode de paiement est requis')
        .isIn(['mobile_money', 'bank_transfer', 'cash', 'card', 'orange_money', 'mvola']),
    body('amount')
        .optional()
        .isNumeric().withMessage('Le montant doit être un nombre'),
    body('paymentReference')
        .optional()
        .trim(),
    body('status')
        .optional()
        .isIn(['en_attente', 'paye', 'rembourse', 'echoue']),
];

const emailValidator = [
    param('id').isMongoId().withMessage('ID invalide'),
    body('subject')
        .notEmpty().withMessage('Le sujet est requis')
        .isLength({ min: 3, max: 200 }).withMessage('Le sujet doit contenir entre 3 et 200 caractères'),
    body('message')
        .notEmpty().withMessage('Le message est requis')
        .isLength({ min: 10, max: 5000 }).withMessage('Le message doit contenir entre 10 et 5000 caractères'),
];

const smsValidator = [
    param('id').isMongoId().withMessage('ID invalide'),
    body('message')
        .notEmpty().withMessage('Le message SMS est requis')
        .isLength({ min: 5, max: 160 }).withMessage('Le SMS doit contenir entre 5 et 160 caractères'),
];

const bulkEmailValidator = [
    body('subject')
        .notEmpty().withMessage('Le sujet est requis'),
    body('message')
        .notEmpty().withMessage('Le message est requis'),
    body('recipients')
        .optional()
        .isArray(),
    body('filters')
        .optional()
        .isObject(),
];

// ================= ROUTES PUBLIQUES =================
router.post(
    '/',
    createRegistrationValidator,
    validate,
    registrationController.createRegistration
);

router.get(
    '/user/:email',
    registrationController.getUserRegistrations
);

// ================= ROUTES ADMIN (authentifiées) =================
router.use(authenticate);

// Routes de statistiques et export
router.get(
    '/stats',
    requireAdmin,
    registrationController.getRegistrationStats
);

router.get(
    '/export',
    requireEditor,
    registrationController.exportRegistrations
);

// Routes CRUD de base
router.get(
    '/',
    requireEditor,
    registrationController.getRegistrations
);

router.get(
    '/:id',
    requireEditor,
    idValidator,
    validate,
    registrationController.getRegistrationById
);

router.put(
    '/:id',
    requireEditor,
    updateRegistrationValidator,
    validate,
    registrationController.updateRegistration
);

router.delete(
    '/:id',
    requireAdmin,
    idValidator,
    validate,
    registrationController.deleteRegistration
);

// Routes d'action sur les inscriptions
router.post(
    '/:id/confirm',
    requireEditor,
    idValidator,
    validate,
    registrationController.confirmRegistration
);

router.post(
    '/:id/cancel',
    requireEditor,
    idValidator,
    validate,
    registrationController.cancelRegistration
);

router.post(
    '/:id/attendance',
    requireEditor,
    idValidator,
    validate,
    registrationController.markAttendance
);

router.post(
    '/:id/reminder',
    requireEditor,
    idValidator,
    validate,
    registrationController.sendReminder
);

// Routes de paiement
router.post(
    '/:id/payment',
    requireEditor,
    paymentValidator,
    validate,
    registrationController.processPayment
);

// Routes de communication (EMAIL)
router.post(
    '/:id/send-email',
    requireEditor,
    emailValidator,
    validate,
    registrationController.sendCustomEmail
);

router.post(
    '/:id/payment-confirmation',
    requireEditor,
    idValidator,
    validate,
    registrationController.sendPaymentConfirmation
);

// Routes de communication (SMS)
router.post(
    '/:id/send-sms',
    requireEditor,
    smsValidator,
    validate,
    registrationController.sendSmsToRegistration
);

// Routes de communication en masse
router.post(
    '/bulk-email',
    requireAdmin,
    bulkEmailValidator,
    validate,
    registrationController.sendBulkEmail
);

export default router;