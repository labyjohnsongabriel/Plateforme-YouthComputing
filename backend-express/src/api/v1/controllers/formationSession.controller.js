// src/api/v1/controllers/formationSession.controller.js
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import ApiError from '../utils/apiError.js';
import FormationSession from '../models/FormationSession.model.js';
import Formation from '../models/Formation.model.js';
import Registration from '../models/Registration.model.js';
import mongoose from 'mongoose';

// ─── ROUTES PUBLIQUES ──────────────────────────────────────────────────────

/**
 * GET /api/v1/sessions
 * Récupérer toutes les sessions avec filtres
 */
export const getSessions = asyncHandler(async (req, res) => {
    const { 
        page = 1, 
        limit = 20, 
        formationId,
        status,
        upcoming,
        instructor,
        startDateFrom,
        startDateTo
    } = req.query;

    // Construire le filtre
    const filter = {};
    
    if (formationId) filter.formation = formationId;
    if (instructor) filter.instructor = instructor;
    
    // Pour le public, ne montrer que les sessions planifiées et en cours
    if (!req.user) {
        filter.status = { $in: ['planifiee', 'en_cours'] };
    } else if (status) {
        filter.status = status;
    }

    // Sessions à venir
    if (upcoming === 'true') {
        filter.startDate = { $gte: new Date() };
    }

    // Filtre par date
    if (startDateFrom || startDateTo) {
        filter.startDate = {};
        if (startDateFrom) filter.startDate.$gte = new Date(startDateFrom);
        if (startDateTo) filter.startDate.$lte = new Date(startDateTo);
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [sessions, total] = await Promise.all([
        FormationSession.find(filter)
            .populate('formation', 'title slug description level category price isPublished')
            .populate('instructor', 'firstName lastName email photo')
            .sort({ startDate: 1 })
            .skip(skip)
            .limit(limitNum)
            .lean(),
        FormationSession.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / limitNum);

    // Ajouter les places disponibles
    const sessionsWithSpots = sessions.map(session => ({
        ...session,
        availableSpots: session.availableSpots,
        isFull: session.isFull
    }));

    ApiResponse.success(res, {
        data: sessionsWithSpots,
        pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            pages: totalPages,
            hasNext: pageNum < totalPages,
            hasPrev: pageNum > 1
        }
    }, 'Sessions récupérées avec succès');
});

/**
 * GET /api/v1/sessions/:id
 * Récupérer une session par ID
 */
export const getSessionById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const session = await FormationSession.findById(id)
        .populate('formation', 'title slug description duration level category price isPublished')
        .populate('instructor', 'firstName lastName email photo bio')
        .lean();

    if (!session) {
        throw ApiError.notFound('Session non trouvée');
    }

    // Pour le public, vérifier que la session est visible
    if (!req.user && !['planifiee', 'en_cours'].includes(session.status)) {
        throw ApiError.notFound('Session non trouvée');
    }

    const sessionData = {
        ...session,
        availableSpots: session.availableSpots,
        isFull: session.isFull,
        registrationCount: await Registration.countDocuments({ 
            session: id, 
            status: { $in: ['confirme', 'en_cours'] }
        })
    };

    ApiResponse.success(res, sessionData, 'Session récupérée avec succès');
});

/**
 * GET /api/v1/sessions/upcoming
 * Récupérer les sessions à venir (publique)
 */
export const getUpcomingSessions = asyncHandler(async (req, res) => {
    const { limit = 6, category } = req.query;

    const filter = {
        startDate: { $gte: new Date() },
        status: 'planifiee'
    };

    if (category) {
        const formations = await Formation.find({ category }).select('_id');
        filter.formation = { $in: formations.map(f => f._id) };
    }

    const sessions = await FormationSession.find(filter)
        .populate('formation', 'title slug category')
        .populate('instructor', 'firstName lastName')
        .sort({ startDate: 1 })
        .limit(parseInt(limit))
        .lean();

    const sessionsWithSpots = sessions.map(session => ({
        ...session,
        availableSpots: session.availableSpots
    }));

    ApiResponse.success(res, sessionsWithSpots, 'Sessions à venir récupérées avec succès');
});

/**
 * GET /api/v1/sessions/statistics
 * Statistiques globales des sessions (publique)
 */
export const getSessionStatistics = asyncHandler(async (req, res) => {
    const now = new Date();

    const [
        totalSessions,
        upcomingSessions,
        ongoingSessions,
        completedSessions,
        totalParticipants,
        avgParticipantsPerSession
    ] = await Promise.all([
        FormationSession.countDocuments(),
        FormationSession.countDocuments({ startDate: { $gte: now }, status: 'planifiee' }),
        FormationSession.countDocuments({ status: 'en_cours' }),
        FormationSession.countDocuments({ status: 'terminee' }),
        FormationSession.aggregate([
            { $group: { _id: null, total: { $sum: '$currentParticipants' } } }
        ]),
        FormationSession.aggregate([
            { $group: { _id: null, avg: { $avg: '$currentParticipants' } } }
        ])
    ]);

    const stats = {
        totalSessions,
        upcomingSessions,
        ongoingSessions,
        completedSessions,
        totalParticipants: totalParticipants[0]?.total || 0,
        avgParticipantsPerSession: Math.round(avgParticipantsPerSession[0]?.avg || 0)
    };

    ApiResponse.success(res, stats, 'Statistiques récupérées avec succès');
});

// ─── ROUTES PROTÉGÉES ─────────────────────────────────────────────────────

/**
 * POST /api/v1/sessions
 * Créer une nouvelle session
 */
export const createSession = asyncHandler(async (req, res) => {
    const {
        formation,
        startDate,
        endDate,
        location,
        maxParticipants,
        notes,
        instructor
    } = req.body;

    // Vérifier que la formation existe
    const formationExists = await Formation.findById(formation);
    if (!formationExists) {
        throw ApiError.notFound('Formation non trouvée');
    }

    // Vérifier que la date de début est antérieure à la date de fin
    if (new Date(startDate) >= new Date(endDate)) {
        throw ApiError.badRequest('La date de début doit être antérieure à la date de fin');
    }

    // Vérifier les conflits de dates
    const conflictingSessions = await FormationSession.find({
        formation,
        $or: [
            {
                startDate: { $lte: new Date(startDate) },
                endDate: { $gte: new Date(startDate) }
            },
            {
                startDate: { $lte: new Date(endDate) },
                endDate: { $gte: new Date(endDate) }
            }
        ],
        status: { $in: ['planifiee', 'en_cours'] }
    });

    if (conflictingSessions.length > 0) {
        throw ApiError.badRequest('Une session existe déjà sur cette période');
    }

    // Créer la session
    const session = await FormationSession.create({
        formation,
        startDate,
        endDate,
        location: location || { type: 'en_ligne' },
        maxParticipants: maxParticipants || formationExists.maxParticipants || 30,
        notes,
        instructor,
        currentParticipants: 0,
        status: 'planifiee'
    });

    // Mettre à jour les statistiques de la formation
    await Formation.findByIdAndUpdate(formation, {
        $inc: { 'stats.totalSessions': 1 }
    });

    await session.populate('formation', 'title slug');
    await session.populate('instructor', 'firstName lastName email');

    ApiResponse.created(res, session, 'Session créée avec succès');
});

/**
 * PUT /api/v1/sessions/:id
 * Mettre à jour une session
 */
export const updateSession = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const updateData = { ...req.body };

    const session = await FormationSession.findById(id);
    if (!session) {
        throw ApiError.notFound('Session non trouvée');
    }

    // Vérifier que la session n'est pas terminée ou annulée
    if (session.status === 'terminee' || session.status === 'annulee') {
        throw ApiError.badRequest('Impossible de modifier une session terminée ou annulée');
    }

    // Vérifier les dates
    if (updateData.startDate && updateData.endDate) {
        if (new Date(updateData.startDate) >= new Date(updateData.endDate)) {
            throw ApiError.badRequest('La date de début doit être antérieure à la date de fin');
        }
    }

    // Vérifier la capacité
    if (updateData.maxParticipants && updateData.maxParticipants < session.currentParticipants) {
        throw ApiError.badRequest(
            `Impossible de réduire la capacité en dessous du nombre d'inscrits actuels (${session.currentParticipants})`
        );
    }

    // Vérifier les conflits de dates
    if (updateData.startDate || updateData.endDate) {
        const start = updateData.startDate || session.startDate;
        const end = updateData.endDate || session.endDate;
        
        const conflictingSessions = await FormationSession.find({
            _id: { $ne: id },
            formation: session.formation,
            $or: [
                { startDate: { $lte: new Date(start) }, endDate: { $gte: new Date(start) } },
                { startDate: { $lte: new Date(end) }, endDate: { $gte: new Date(end) } }
            ],
            status: { $in: ['planifiee', 'en_cours'] }
        });

        if (conflictingSessions.length > 0) {
            throw ApiError.badRequest('Une autre session existe déjà sur cette période');
        }
    }

    const updatedSession = await FormationSession.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
    )
    .populate('formation', 'title slug')
    .populate('instructor', 'firstName lastName email');

    ApiResponse.success(res, updatedSession, 'Session mise à jour avec succès');
});

/**
 * DELETE /api/v1/sessions/:id
 * Supprimer une session
 */
export const deleteSession = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const session = await FormationSession.findById(id);
    if (!session) {
        throw ApiError.notFound('Session non trouvée');
    }

    // Vérifier s'il y a des inscriptions
    const registrationsCount = await Registration.countDocuments({ 
        session: id,
        status: { $ne: 'annule' }
    });

    if (registrationsCount > 0) {
        throw ApiError.badRequest(
            `Impossible de supprimer la session car ${registrationsCount} inscription(s) y sont associées`
        );
    }

    // Mettre à jour les statistiques de la formation
    await Formation.findByIdAndUpdate(session.formation, {
        $inc: { 'stats.totalSessions': -1 }
    });

    await session.deleteOne();

    ApiResponse.success(res, null, 'Session supprimée avec succès');
});

/**
 * PATCH /api/v1/sessions/:id/status
 * Changer le statut d'une session
 */
export const updateSessionStatus = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status, reason } = req.body;

    const validStatuses = ['planifiee', 'en_cours', 'terminee', 'annulee', 'complete'];
    if (!validStatuses.includes(status)) {
        throw ApiError.badRequest('Statut invalide');
    }

    const session = await FormationSession.findById(id);
    if (!session) {
        throw ApiError.notFound('Session non trouvée');
    }

    // Vérifier les transitions de statut valides
    const validTransitions = {
        'planifiee': ['en_cours', 'annulee'],
        'en_cours': ['terminee', 'annulee', 'complete'],
        'terminee': [],
        'annulee': [],
        'complete': []
    };

    if (!validTransitions[session.status].includes(status)) {
        throw ApiError.badRequest(`Transition de statut invalide: ${session.status} -> ${status}`);
    }

    // Mettre à jour
    const updateData = { status };
    if (status === 'annulee' && reason) {
        updateData.notes = reason;
    }

    const updatedSession = await FormationSession.findByIdAndUpdate(
        id,
        updateData,
        { new: true }
    )
    .populate('formation', 'title slug')
    .populate('instructor', 'firstName lastName');

    ApiResponse.success(res, updatedSession, `Statut mis à jour : ${status}`);
});

/**
 * GET /api/v1/sessions/:id/registrations
 * Récupérer les inscriptions d'une session
 */
export const getSessionRegistrations = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { page = 1, limit = 10, status } = req.query;

    const session = await FormationSession.findById(id);
    if (!session) {
        throw ApiError.notFound('Session non trouvée');
    }

    const filter = { session: id };
    if (status) filter.status = status;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [registrations, total] = await Promise.all([
        Registration.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum)
            .lean(),
        Registration.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / limitNum);

    // Statistiques de la session
    const stats = {
        totalRegistrations: await Registration.countDocuments({ session: id }),
        confirmed: await Registration.countDocuments({ session: id, status: 'confirme' }),
        pending: await Registration.countDocuments({ session: id, status: 'en_attente' }),
        cancelled: await Registration.countDocuments({ session: id, status: 'annule' }),
        completed: await Registration.countDocuments({ session: id, status: 'complete' }),
        rate: session.maxParticipants > 0 
            ? Math.round((session.currentParticipants / session.maxParticipants) * 100) 
            : 0
    };

    ApiResponse.success(res, {
        registrations,
        stats,
        pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            pages: totalPages,
            hasNext: pageNum < totalPages,
            hasPrev: pageNum > 1
        }
    }, 'Inscriptions récupérées avec succès');
});

/**
 * POST /api/v1/sessions/:id/register
 * Inscrire un participant à une session
 */
export const registerToSession = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const {
        userName,
        userEmail,
        userPhone,
        motivation
    } = req.body;

    const session = await FormationSession.findById(id);
    if (!session) {
        throw ApiError.notFound('Session non trouvée');
    }

    // Vérifier si la session est disponible
    if (session.status !== 'planifiee' && session.status !== 'en_cours') {
        throw ApiError.badRequest('Cette session n\'est pas disponible pour inscription');
    }

    // Vérifier la capacité
    if (session.currentParticipants >= session.maxParticipants) {
        throw ApiError.badRequest('Cette session a atteint sa capacité maximale');
    }

    // Vérifier si l'email est déjà inscrit
    const existingRegistration = await Registration.findOne({
        session: id,
        userEmail: userEmail.toLowerCase(),
        status: { $ne: 'annule' }
    });

    if (existingRegistration) {
        throw ApiError.badRequest('Cet email est déjà inscrit à cette session');
    }

    // Créer l'inscription
    const registration = await Registration.create({
        session: id,
        formation: session.formation,
        userName,
        userEmail: userEmail.toLowerCase(),
        userPhone,
        motivation,
        status: 'confirme',
        paymentStatus: 'non_requis'
    });

    // Mettre à jour le nombre de participants
    await FormationSession.findByIdAndUpdate(id, {
        $inc: { currentParticipants: 1 }
    });

    // Mettre à jour les statistiques de la formation
    await Formation.findByIdAndUpdate(session.formation, {
        $inc: { 'stats.students': 1 }
    });

    ApiResponse.created(res, registration, 'Inscription effectuée avec succès');
});

/**
 * PATCH /api/v1/sessions/:id/registrations/:registrationId
 * Mettre à jour le statut d'une inscription
 */
export const updateRegistrationStatus = asyncHandler(async (req, res) => {
    const { id, registrationId } = req.params;
    const { status, notes } = req.body;

    const validStatuses = ['en_attente', 'confirme', 'annule', 'liste_attente', 'absent', 'complete'];
    if (!validStatuses.includes(status)) {
        throw ApiError.badRequest('Statut invalide');
    }

    const registration = await Registration.findOne({
        _id: registrationId,
        session: id
    });

    if (!registration) {
        throw ApiError.notFound('Inscription non trouvée');
    }

    // Si l'inscription est annulée, décrémenter le nombre de participants
    if (status === 'annule' && registration.status !== 'annule') {
        await FormationSession.findByIdAndUpdate(id, {
            $inc: { currentParticipants: -1 }
        });
    }

    // Si l'inscription passe de annulé à confirmé, incrémenter
    if (status !== 'annule' && registration.status === 'annule') {
        await FormationSession.findByIdAndUpdate(id, {
            $inc: { currentParticipants: 1 }
        });
    }

    registration.status = status;
    if (notes) registration.notes = notes;
    await registration.save();

    ApiResponse.success(res, registration, 'Statut de l\'inscription mis à jour');
});

/**
 * DELETE /api/v1/sessions/:id/registrations/:registrationId
 * Supprimer une inscription
 */
export const deleteRegistration = asyncHandler(async (req, res) => {
    const { id, registrationId } = req.params;

    const registration = await Registration.findOne({
        _id: registrationId,
        session: id
    });

    if (!registration) {
        throw ApiError.notFound('Inscription non trouvée');
    }

    // Décrémenter le nombre de participants
    if (registration.status !== 'annule') {
        await FormationSession.findByIdAndUpdate(id, {
            $inc: { currentParticipants: -1 }
        });
    }

    await registration.deleteOne();

    ApiResponse.success(res, null, 'Inscription supprimée avec succès');
});