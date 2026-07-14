import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import ApiError from '../utils/apiError.js';
import mongoose from 'mongoose';
import Registration from '../models/Registration.model.js';
import FormationSession from '../models/FormationSession.model.js';
import Formation from '../models/Formation.model.js';
import paginate from '../utils/paginate.js';
import { 
    sendRegistrationConfirmation, 
    sendRegistrationReminder 
} from '../utils/emailService.js';
import { sendEmail, sendPaymentConfirmationEmail, sendSms } from '../services/email.service.js';

/**
 * Créer une nouvelle inscription (publique)
 */


export const createRegistration = asyncHandler(async (req, res) => {
    const { session, userName, userEmail, userPhone, motivation } = req.body;

    console.log('Creating registration for session:', session);
    console.log('User:', userName, userEmail);

    const sessionData = await FormationSession.findById(session).populate('formation');

    if (!sessionData) {
        throw ApiError.notFound('Session non trouvée');
    }

    const currentRegistrations = await Registration.countDocuments({
        session,
        status: { $in: ['en_attente', 'confirme'] }
    });

    let registration;
    let statusMessage = 'Inscription créée avec succès';

    if (currentRegistrations >= sessionData.maxParticipants) {
        registration = await Registration.create({
            session,
            formation: sessionData.formation?._id,
            userName,
            userEmail,
            userPhone,
            motivation,
            status: 'liste_attente',
        });
        statusMessage = 'Inscription en liste d\'attente';
    } else {
        registration = await Registration.create({
            session,
            formation: sessionData.formation?._id,
            userName,
            userEmail,
            userPhone,
            motivation,
            status: 'en_attente',
        });
    }

    try {
        await sendRegistrationConfirmation(registration, sessionData);
    } catch (emailError) {
        console.error('Erreur envoi email:', emailError);
    }

    ApiResponse.created(res, registration, statusMessage);
});

/**
 * Récupérer toutes les inscriptions (admin)
 */
export const getRegistrations = asyncHandler(async (req, res) => {
    const query = {};

    if (req.query.session) query.session = req.query.session;
    if (req.query.status) query.status = req.query.status;
    if (req.query.paymentStatus) query.paymentStatus = req.query.paymentStatus;
    if (req.query.userEmail) query.userEmail = { $regex: req.query.userEmail, $options: 'i' };
    if (req.query.userName) query.userName = { $regex: req.query.userName, $options: 'i' };
    if (req.query.registrationNumber) query.registrationNumber = req.query.registrationNumber;

    const result = await paginate(Registration, query, {
        page: req.query.page ? parseInt(req.query.page) : 1,
        limit: req.query.limit ? parseInt(req.query.limit) : 20,
        sort: req.query.sort || { createdAt: -1 },
        populate: ['session', 'formation'],
    });

    ApiResponse.paginated(res, result.data, result.pagination);
});

/**
 * Récupérer une inscription par ID (admin)
 */
export const getRegistrationById = asyncHandler(async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        throw ApiError.badRequest('ID invalide');
    }

    const registration = await Registration.findById(req.params.id)
        .populate('session')
        .populate('formation');

    if (!registration) {
        throw ApiError.notFound('Inscription non trouvée');
    }

    ApiResponse.success(res, registration);
});

/**
 * Récupérer les inscriptions d'un utilisateur par email (public)
 */
export const getUserRegistrations = asyncHandler(async (req, res) => {
    const { email } = req.params;

    if (!email) {
        throw ApiError.badRequest('Email requis');
    }

    const registrations = await Registration.find({ userEmail: email.toLowerCase() })
        .populate('session')
        .populate('formation')
        .sort({ createdAt: -1 });

    ApiResponse.success(res, registrations);
});

/**
 * Mettre à jour une inscription (admin)
 */
export const updateRegistration = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw ApiError.badRequest('ID invalide');
    }

    const updateData = { ...req.body };
    delete updateData._id;
    delete updateData.registrationNumber;
    delete updateData.createdAt;

    const registration = await Registration.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
    ).populate('session').populate('formation');

    if (!registration) {
        throw ApiError.notFound('Inscription non trouvée');
    }

    if (updateData.status === 'confirme' && registration.status !== 'confirme') {
        try {
            await sendRegistrationConfirmation(registration, registration.session);
        } catch (emailError) {
            console.error('Erreur envoi email confirmation:', emailError);
        }
    }

    ApiResponse.success(res, registration, 'Inscription mise à jour');
});

/**
 * Supprimer une inscription (admin)
 */
export const deleteRegistration = asyncHandler(async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        throw ApiError.badRequest('ID invalide');
    }

    const registration = await Registration.findById(req.params.id);

    if (!registration) {
        throw ApiError.notFound('Inscription non trouvée');
    }

    await registration.deleteOne();

    ApiResponse.success(res, null, 'Inscription supprimée');
});

/**
 * Confirmer une inscription (admin)
 */
export const confirmRegistration = asyncHandler(async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        throw ApiError.badRequest('ID invalide');
    }

    const registration = await Registration.findById(req.params.id)
        .populate('session')
        .populate('formation');

    if (!registration) {
        throw ApiError.notFound('Inscription non trouvée');
    }

    if (registration.session) {
        const confirmedCount = await Registration.countDocuments({
            session: registration.session._id,
            status: 'confirme'
        });

        if (confirmedCount >= registration.session.maxParticipants) {
            throw ApiError.conflict('La session a atteint sa capacité maximale');
        }

        registration.session.currentParticipants = (registration.session.currentParticipants || 0) + 1;
        await registration.session.save();
    }

    registration.status = 'confirme';
    registration.confirmationSentAt = new Date();
    await registration.save();

    try {
        await sendRegistrationConfirmation(registration, registration.session);
    } catch (emailError) {
        console.error('Erreur envoi email confirmation:', emailError);
    }

    ApiResponse.success(res, registration, 'Inscription confirmée');
});

/**
 * Annuler une inscription
 */
export const cancelRegistration = asyncHandler(async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        throw ApiError.badRequest('ID invalide');
    }

    const registration = await Registration.findById(req.params.id);

    if (!registration) {
        throw ApiError.notFound('Inscription non trouvée');
    }

    if (registration.status === 'confirme' && registration.session) {
        registration.session.currentParticipants = Math.max(0, (registration.session.currentParticipants || 0) - 1);
        await registration.session.save();
    }

    registration.status = 'annule';
    await registration.save();

    ApiResponse.success(res, registration, 'Inscription annulée');
});

/**
 * Marquer comme présent
 */
export const markAttendance = asyncHandler(async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        throw ApiError.badRequest('ID invalide');
    }

    const registration = await Registration.findById(req.params.id);

    if (!registration) {
        throw ApiError.notFound('Inscription non trouvée');
    }

    registration.status = 'complete';
    registration.attendedAt = new Date();
    await registration.save();

    ApiResponse.success(res, registration, 'Présence marquée');
});

/**
 * Envoyer un rappel
 */
export const sendReminder = asyncHandler(async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        throw ApiError.badRequest('ID invalide');
    }

    const registration = await Registration.findById(req.params.id)
        .populate('session')
        .populate('formation');

    if (!registration) {
        throw ApiError.notFound('Inscription non trouvée');
    }

    try {
        await sendRegistrationReminder(registration, registration.session);
        registration.reminderSentAt = new Date();
        await registration.save();

        ApiResponse.success(res, registration, 'Rappel envoyé');
    } catch (emailError) {
        console.error('Erreur envoi rappel:', emailError);
        throw ApiError.internal('Erreur lors de l\'envoi du rappel');
    }
});

/**
 * Statistiques des inscriptions
 */
export const getRegistrationStats = asyncHandler(async (req, res) => {
    const stats = await Registration.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const paymentStats = await Registration.aggregate([
        { $group: { _id: '$paymentStatus', count: { $sum: 1 } } }
    ]);

    const total = await Registration.countDocuments();

    ApiResponse.success(res, {
        total,
        byStatus: stats,
        byPaymentStatus: paymentStats
    });
});

/**
 * Exporter les inscriptions (CSV)
 */
export const exportRegistrations = asyncHandler(async (req, res) => {
    const { sessionId } = req.query;

    const query = {};
    if (sessionId) query.session = sessionId;

    const registrations = await Registration.find(query)
        .populate('session')
        .populate('formation')
        .sort({ createdAt: -1 });

    const fields = [
        'Numéro d\'inscription',
        'Nom',
        'Email',
        'Téléphone',
        'Session',
        'Formation',
        'Statut',
        'Statut paiement',
        'Date d\'inscription'
    ];

    const rows = registrations.map(reg => [
        reg.registrationNumber,
        reg.userName,
        reg.userEmail,
        reg.userPhone || '',
        reg.session?.title || '',
        reg.formation?.title || '',
        reg.status,
        reg.paymentStatus,
        new Date(reg.createdAt).toLocaleDateString('fr-FR')
    ]);

    const csvContent = [
        fields.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=inscriptions_${Date.now()}.csv`);
    res.send(csvContent);
});

export const processPayment = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { 
        paymentMethod, 
        paymentPlan, 
        paymentAmount, 
        paymentReference, 
        paymentStatus,
        sendConfirmation = true 
    } = req.body;

    // Vérifier l'ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw ApiError.badRequest('ID d\'inscription invalide');
    }

    // Récupérer l'inscription
    const registration = await Registration.findById(id)
        .populate('session')
        .populate('formation')
        .populate('user');

    if (!registration) {
        throw ApiError.notFound('Inscription non trouvée');
    }

    // Mettre à jour les informations de paiement
    registration.paymentStatus = paymentStatus || 'paye';
    registration.paymentMethod = paymentMethod;
    registration.paymentAmount = paymentAmount;
    registration.paymentReference = paymentReference;
    registration.paymentDate = new Date();
    
    // Si le paiement est confirmé, mettre à jour le statut de l'inscription
    if (paymentStatus === 'paye') {
        registration.status = 'confirme';
    }
    
    await registration.save();

    // Envoyer un email de confirmation si demandé
    if (sendConfirmation && registration.userEmail) {
        try {
            await sendPaymentConfirmationEmail({
                to: registration.userEmail,
                name: registration.userName,
                registrationNumber: registration.registrationNumber,
                amount: paymentAmount,
                paymentMethod: paymentMethod,
                paymentReference: paymentReference,
                formationTitle: registration.formation?.title || registration.session?.title || 'la formation'
            });
        } catch (emailError) {
            console.error('Erreur envoi email confirmation paiement:', emailError);
            // Ne pas bloquer la réponse si l'email échoue
        }
    }

    ApiResponse.success(res, {
        registrationId: registration._id,
        paymentStatus: registration.paymentStatus,
        status: registration.status
    }, 'Paiement enregistré avec succès');
});

export const sendCustomEmail = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { subject, message, template = 'custom' } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw ApiError.badRequest('ID d\'inscription invalide');
    }

    if (!subject || !message) {
        throw ApiError.badRequest('Le sujet et le message sont requis');
    }

    const registration = await Registration.findById(id)
        .populate('session')
        .populate('formation');

    if (!registration) {
        throw ApiError.notFound('Inscription non trouvée');
    }

    // Vérifier que l'email existe
    if (!registration.userEmail) {
        throw ApiError.badRequest('L\'apprenant n\'a pas d\'adresse email');
    }

    try {
        // Utiliser le service d'email
        const emailSent = await sendEmail(
            registration.userEmail,
            subject,
            template,
            {
                name: registration.userName,
                message: message,
                registrationNumber: registration.registrationNumber,
                formationTitle: registration.formation?.title || registration.session?.title || 'la formation',
                startDate: registration.session?.startDate
            }
        );

        if (!emailSent) {
            throw new Error('Email service returned false');
        }

        // Enregistrer l'historique
        registration.emailHistory = registration.emailHistory || [];
        registration.emailHistory.push({
            type: template,
            subject: subject,
            message: message,
            sentAt: new Date(),
            sentBy: req.userId,
            to: registration.userEmail
        });
        await registration.save();

        ApiResponse.success(res, {
            to: registration.userEmail,
            subject: subject
        }, 'Email envoyé avec succès');
    } catch (error) {
        console.error('Send email error:', error);
        throw ApiError.internal('Erreur lors de l\'envoi de l\'email: ' + error.message);
    }
});
/**
 * Envoyer un SMS à un apprenant
 */
export const sendSmsToRegistration = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { message } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw ApiError.badRequest('ID d\'inscription invalide');
    }

    if (!message) {
        throw ApiError.badRequest('Le message SMS est requis');
    }

    const registration = await Registration.findById(id);

    if (!registration) {
        throw ApiError.notFound('Inscription non trouvée');
    }

    if (!registration.userPhone) {
        throw ApiError.badRequest('L\'apprenant n\'a pas de numéro de téléphone');
    }

    const smsSent = await sendSms({
        to: registration.userPhone,
        message: message,
        sender: 'YouthComp'
    });

    if (!smsSent) {
        throw ApiError.internal('Échec de l\'envoi du SMS');
    }

    registration.smsHistory = registration.smsHistory || [];
    registration.smsHistory.push({
        message: message,
        sentAt: new Date(),
        sentBy: req.userId,
        to: registration.userPhone
    });
    await registration.save();

    ApiResponse.success(res, {
        to: registration.userPhone,
        message: message.substring(0, 50) + '...'
    }, 'SMS envoyé avec succès');
});

/**
 * Envoyer une confirmation de paiement par email
 */
export const sendPaymentConfirmation = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw ApiError.badRequest('ID d\'inscription invalide');
    }

    const registration = await Registration.findById(id)
        .populate('session')
        .populate('formation');

    if (!registration) {
        throw ApiError.notFound('Inscription non trouvée');
    }

    if (registration.paymentStatus !== 'paye') {
        throw ApiError.badRequest('Le paiement n\'a pas encore été confirmé');
    }

    const emailSent = await sendPaymentConfirmationEmail({
        to: registration.userEmail,
        name: registration.userName,
        registrationNumber: registration.registrationNumber,
        amount: registration.paymentAmount,
        paymentMethod: registration.paymentMethod,
        paymentReference: registration.paymentReference,
        formationTitle: registration.formation?.title || registration.session?.title
    });

    if (!emailSent) {
        throw ApiError.internal('Échec de l\'envoi de l\'email de confirmation');
    }

    ApiResponse.success(res, null, 'Email de confirmation de paiement envoyé');
});

/**
 * Envoyer des emails en masse
 */
export const sendBulkEmail = asyncHandler(async (req, res) => {
    const { recipients, subject, message, filters } = req.body;

    let registrationList = [];

    if (recipients && recipients.length > 0) {
        registrationList = await Registration.find({
            _id: { $in: recipients }
        }).populate('session').populate('formation');
    } else if (filters) {
        const query = {};
        if (filters.status) query.status = filters.status;
        if (filters.session) query.session = filters.session;
        if (filters.paymentStatus) query.paymentStatus = filters.paymentStatus;

        registrationList = await Registration.find(query)
            .populate('session')
            .populate('formation');
    } else {
        throw ApiError.badRequest('Aucun destinataire spécifié');
    }

    if (registrationList.length === 0) {
        throw ApiError.notFound('Aucun destinataire trouvé');
    }

    let successCount = 0;
    let failCount = 0;

    for (const registration of registrationList) {
        try {
            await sendEmail({
                to: registration.userEmail,
                subject: subject,
                template: 'bulk',
                data: {
                    name: registration.userName,
                    message: message,
                    registrationNumber: registration.registrationNumber
                }
            });
            successCount++;
        } catch (error) {
            failCount++;
            console.error(`Failed to send email to ${registration.userEmail}:`, error);
        }
    }

    ApiResponse.success(res, {
        total: registrationList.length,
        successCount,
        failCount
    }, `${successCount} emails envoyés avec succès sur ${registrationList.length}`);
});