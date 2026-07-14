import express from 'express';
const router = express.Router();
import * as paymentController from '../controllers/payment.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { body, param } from 'express-validator';

// Validation
const initiatePaymentValidator = [
    body('registrationId').isMongoId().withMessage('ID d\'inscription invalide'),
    body('method').isIn(['orange_money', 'mvola', 'mobile_money', 'bank_transfer', 'card', 'cash']),
    body('plan').isIn(['full', 'half', 'quarter']),
    body('amount').isNumeric().withMessage('Montant invalide'),
    body('phoneNumber').optional().matches(/^[0-9+\s-]{8,}$/).withMessage('Numéro invalide')
];

// Routes publiques (webhooks)
router.post('/orange-webhook', paymentController.orangeMoneyWebhook);
router.post('/mvola-webhook', paymentController.mvolaWebhook);

// Routes protégées
router.use(authenticate);

// Initier un paiement
router.post('/initiate', initiatePaymentValidator, validate, paymentController.initiatePayment);

// Vérifier statut
router.get('/status/:paymentId', paymentController.checkPaymentStatus);

// Historique utilisateur
router.get('/my-payments', paymentController.getUserPayments);

// Routes admin
router.get('/stats', requireAdmin, paymentController.getPaymentStats);
router.post('/:paymentId/refund', requireAdmin, paymentController.refundPayment);
router.post('/confirm', requireAdmin, paymentController.confirmPayment);

export default router;