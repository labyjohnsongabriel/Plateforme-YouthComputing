import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import ApiError from '../utils/apiError.js';
import Payment from '../models/Payment.model.js';
import Registration from '../models/Registration.model.js';
import orangeMoneyService from '../services/orange-money.service.js';
import mvolaService from '../services/mvola.service.js';
import { sendPaymentConfirmationEmail } from '../services/email.service.js';
import mongoose from 'mongoose';

/**
 * Initier un paiement
 */
export const initiatePayment = asyncHandler(async (req, res) => {
    const { registrationId, method, plan, amount, phoneNumber } = req.body;

    if (!registrationId || !method || !plan) {
        throw ApiError.badRequest('Données de paiement incomplètes');
    }

    const registration = await Registration.findById(registrationId)
        .populate('user')
        .populate('session');

    if (!registration) {
        throw ApiError.notFound('Inscription non trouvée');
    }

    // Vérifier si un paiement existe déjà
    const existingPayment = await Payment.findOne({ 
        registrationId, 
        status: { $in: ['pending', 'processing', 'completed'] } 
    });

    if (existingPayment && existingPayment.status === 'completed') {
        throw ApiError.conflict('Un paiement a déjà été effectué pour cette inscription');
    }

    const orderId = `YCP-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    let paymentResult;
    
    switch (method) {
        case 'orange_money':
            if (!phoneNumber) throw ApiError.badRequest('Numéro Orange Money requis');
            paymentResult = await orangeMoneyService.initiatePayment(
                phoneNumber, amount, orderId, `Formation ${registration.session?.title}`
            );
            break;
        case 'mvola':
            if (!phoneNumber) throw ApiError.badRequest('Numéro MVola requis');
            paymentResult = await mvolaService.initiatePayment(
                phoneNumber, amount, orderId, `Formation ${registration.session?.title}`
            );
            break;
        case 'bank_transfer':
            paymentResult = {
                success: true,
                transactionId: `BANK-${orderId}`,
                status: 'pending',
                bankDetails: {
                    accountName: 'Youth Computing',
                    accountNumber: '12345678901',
                    bankName: 'BNI Madagascar',
                    iban: 'FR76 1234 5678 9012 3456 7890 123',
                    bic: 'BNIMGMGXXX'
                }
            };
            break;
        case 'cash':
            paymentResult = {
                success: true,
                transactionId: `CASH-${orderId}`,
                status: 'pending',
                instructions: 'Veuillez vous rendre à notre siège pour effectuer le paiement'
            };
            break;
        default:
            throw ApiError.badRequest('Mode de paiement non supporté');
    }

    if (!paymentResult.success) {
        throw ApiError.internal(paymentResult.error || 'Erreur lors de l\'initiation du paiement');
    }

    // Créer l'enregistrement du paiement
    const payment = await Payment.create({
        registrationId,
        userId: req.userId,
        amount,
        method,
        plan,
        status: 'pending',
        transactionId: paymentResult.transactionId,
        phoneNumber,
        metadata: {
            orderId,
            paymentUrl: paymentResult.paymentUrl,
            bankDetails: paymentResult.bankDetails
        }
    });

    ApiResponse.success(res, {
        paymentId: payment._id,
        transactionId: paymentResult.transactionId,
        paymentUrl: paymentResult.paymentUrl,
        status: payment.status,
        bankDetails: paymentResult.bankDetails,
        instructions: paymentResult.instructions
    }, 'Paiement initié avec succès');
});

/**
 * Confirmer un paiement (webhook)
 */
export const confirmPayment = asyncHandler(async (req, res) => {
    const { transactionId, status, amount, metadata } = req.body;

    const payment = await Payment.findOne({ transactionId });
    if (!payment) {
        throw ApiError.notFound('Paiement non trouvé');
    }

    payment.status = status === 'SUCCESS' || status === 'completed' ? 'completed' : 'failed';
    payment.confirmationDate = new Date();
    payment.metadata = { ...payment.metadata, ...metadata };
    await payment.save();

    if (payment.status === 'completed') {
        // Mettre à jour l'inscription
        await Registration.findByIdAndUpdate(payment.registrationId, {
            paymentStatus: 'paye',
            paymentAmount: payment.amount,
            paymentMethod: payment.method,
            paymentDate: new Date(),
            paymentReference: payment.transactionId,
            status: 'confirme'
        });

        // Envoyer email de confirmation
        const registration = await Registration.findById(payment.registrationId)
            .populate('user')
            .populate('session');
        
        if (registration && registration.user) {
            await sendPaymentConfirmationEmail({
                to: registration.user.email,
                name: registration.user.firstName || registration.userName,
                registrationNumber: registration.registrationNumber,
                amount: payment.amount,
                paymentMethod: payment.method,
                paymentReference: payment.transactionId,
                formationTitle: registration.session?.title
            });
        }
    }

    ApiResponse.success(res, payment, 'Paiement confirmé');
});

/**
 * Vérifier le statut d'un paiement
 */
export const checkPaymentStatus = asyncHandler(async (req, res) => {
    const { paymentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(paymentId)) {
        throw ApiError.badRequest('ID de paiement invalide');
    }

    const payment = await Payment.findById(paymentId)
        .populate('registrationId', 'registrationNumber userEmail userName');

    if (!payment) {
        throw ApiError.notFound('Paiement non trouvé');
    }

    // Vérifier le statut auprès du service externe si nécessaire
    let externalStatus = null;
    if (payment.method === 'orange_money' && payment.transactionId) {
        externalStatus = await orangeMoneyService.checkPaymentStatus(payment.transactionId);
        if (externalStatus.success && externalStatus.status === 'completed') {
            payment.status = 'completed';
            await payment.save();
        }
    } else if (payment.method === 'mvola' && payment.transactionId) {
        externalStatus = await mvolaService.checkPaymentStatus(payment.transactionId);
        if (externalStatus.success && externalStatus.status === 'completed') {
            payment.status = 'completed';
            await payment.save();
        }
    }

    ApiResponse.success(res, {
        status: payment.status,
        amount: payment.amount,
        method: payment.method,
        createdAt: payment.createdAt,
        confirmationDate: payment.confirmationDate
    });
});

/**
 * Webhook Orange Money
 */
export const orangeMoneyWebhook = asyncHandler(async (req, res) => {
    const payload = req.body;
    
    const result = await orangeMoneyService.processWebhook(payload);
    
    if (result.status === 'completed') {
        const payment = await Payment.findOne({ transactionId: result.transactionId });
        if (payment) {
            payment.status = 'completed';
            payment.confirmationDate = new Date();
            await payment.save();
            
            await Registration.findByIdAndUpdate(payment.registrationId, {
                paymentStatus: 'paye',
                paymentDate: new Date(),
                status: 'confirme'
            });
        }
    }
    
    res.status(200).send('OK');
});

/**
 * Webhook MVola
 */
export const mvolaWebhook = asyncHandler(async (req, res) => {
    const payload = req.body;
    
    const payment = await Payment.findOne({ transactionId: payload.transactionId });
    if (payment) {
        payment.status = payload.status === 'SUCCESSFUL' ? 'completed' : 'failed';
        payment.confirmationDate = new Date();
        await payment.save();
        
        if (payment.status === 'completed') {
            await Registration.findByIdAndUpdate(payment.registrationId, {
                paymentStatus: 'paye',
                paymentDate: new Date(),
                status: 'confirme'
            });
        }
    }
    
    res.status(200).send('OK');
});

/**
 * Obtenir l'historique des paiements d'un utilisateur
 */
export const getUserPayments = asyncHandler(async (req, res) => {
    const payments = await Payment.find({ userId: req.userId })
        .populate('registrationId', 'registrationNumber formationTitle')
        .sort({ createdAt: -1 });
    
    ApiResponse.success(res, payments);
});

/**
 * Obtenir les statistiques des paiements (admin)
 */
export const getPaymentStats = asyncHandler(async (req, res) => {
    const stats = await Payment.getStats();
    const totalRevenue = await Payment.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    const byMethod = await Payment.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: '$method', total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]);
    
    ApiResponse.success(res, {
        stats,
        totalRevenue: totalRevenue[0]?.total || 0,
        byMethod
    });
});

/**
 * Rembourser un paiement (admin)
 */
export const refundPayment = asyncHandler(async (req, res) => {
    const { paymentId } = req.params;
    const { reason } = req.body;
    
    const payment = await Payment.findById(paymentId);
    if (!payment) {
        throw ApiError.notFound('Paiement non trouvé');
    }
    
    if (payment.status !== 'completed') {
        throw ApiError.badRequest('Seuls les paiements complétés peuvent être remboursés');
    }
    
    payment.status = 'refunded';
    payment.notes = reason;
    await payment.save();
    
    await Registration.findByIdAndUpdate(payment.registrationId, {
        paymentStatus: 'rembourse',
        status: 'annule'
    });
    
    ApiResponse.success(res, payment, 'Paiement remboursé avec succès');
});