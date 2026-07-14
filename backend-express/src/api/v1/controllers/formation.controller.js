// src/api/v1/controllers/formation.controller.js
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import ApiError from '../utils/apiError.js';
import Formation from '../models/Formation.model.js';
import FormationSession from '../models/FormationSession.model.js';
import Registration from '../models/Registration.model.js';
import mongoose from 'mongoose';

// ─── FONCTIONS UTILITAIRES ───────────────────────────────────────────────

/**
 * Générer un slug à partir d'un titre
 */
const generateSlug = (title) => {
    return title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');
};

// ─── ROUTES PUBLIQUES ──────────────────────────────────────────────────────

/**
 * GET /api/v1/formations
 * Récupérer toutes les formations avec filtres et pagination
 */
export const getFormations = asyncHandler(async (req, res) => {
    console.log('📚 getFormations called with query:', req.query);
    
    const { 
        page = 1, 
        limit = 10, 
        category, 
        level, 
        isFeatured, 
        isFree, 
        search,
        sortBy = 'createdAt',
        sortOrder = 'desc'
    } = req.query;

    // Construire le filtre
    const filter = {};
    
    // Par défaut, afficher uniquement les formations publiées pour le public
    if (!req.user) {
        filter.isPublished = true;
    }
    
    if (category) filter.category = category;
    if (level) filter.level = level;
    if (isFeatured === 'true') filter.isFeatured = true;
    if (isFree === 'true') filter['price.isFree'] = true;
    
    // Recherche textuelle
    if (search) {
        filter.$or = [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
            { shortDescription: { $regex: search, $options: 'i' } }
        ];
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Tri
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Exécuter la requête
    const [formations, total] = await Promise.all([
        Formation.find(filter)
            .sort(sort)
            .skip(skip)
            .limit(limitNum)
            .populate('createdBy', 'firstName lastName email')
            .lean(),
        Formation.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / limitNum);

    ApiResponse.success(res, {
        data: formations,
        pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            pages: totalPages,
            hasNext: pageNum < totalPages,
            hasPrev: pageNum > 1
        }
    }, 'Formations récupérées avec succès');
});

/**
 * GET /api/v1/formations/:id
 * Récupérer une formation par ID
 */
export const getFormationById = asyncHandler(async (req, res) => {
    const formation = await Formation.findById(req.params.id)
        .populate('createdBy', 'firstName lastName email')
        .lean();

    if (!formation) {
        throw ApiError.notFound('Formation non trouvée');
    }

    // Pour le public, vérifier que la formation est publiée
    if (!req.user && !formation.isPublished) {
        throw ApiError.notFound('Formation non trouvée');
    }

    ApiResponse.success(res, formation, 'Formation récupérée avec succès');
});

/**
 * GET /api/v1/formations/slug/:slug
 * Récupérer une formation par slug
 */
export const getFormationBySlug = asyncHandler(async (req, res) => {
    const formation = await Formation.findOne({ slug: req.params.slug })
        .populate('createdBy', 'firstName lastName email')
        .lean();

    if (!formation) {
        throw ApiError.notFound('Formation non trouvée');
    }

    // Pour le public, vérifier que la formation est publiée
    if (!req.user && !formation.isPublished) {
        throw ApiError.notFound('Formation non trouvée');
    }

    ApiResponse.success(res, formation, 'Formation récupérée avec succès');
});

/**
 * GET /api/v1/formations/featured
 * Récupérer les formations en vedette
 */
export const getFeaturedFormations = asyncHandler(async (req, res) => {
    const { limit = 6 } = req.query;

    const formations = await Formation.find({
        isPublished: true,
        isFeatured: true
    })
    .sort({ 'stats.rating': -1 })
    .limit(parseInt(limit))
    .populate('createdBy', 'firstName lastName email')
    .lean();

    ApiResponse.success(res, formations, 'Formations en vedette récupérées avec succès');
});

/**
 * GET /api/v1/formations/categories
 * Récupérer toutes les catégories avec comptage
 */
export const getFormationCategories = asyncHandler(async (req, res) => {
    const categories = await Formation.aggregate([
        { $match: { isPublished: true } },
        { $group: {
            _id: '$category',
            count: { $sum: 1 },
            formations: { $push: {
                _id: '$_id',
                title: '$title',
                slug: '$slug',
                level: '$level',
                price: '$price'
            }}
        }},
        { $sort: { count: -1 } }
    ]);

    ApiResponse.success(res, categories, 'Catégories récupérées avec succès');
});

// ─── ROUTES PROTÉGÉES ─────────────────────────────────────────────────────

/**
 * POST /api/v1/formations
 * Créer une formation
 */
export const createFormation = asyncHandler(async (req, res) => {
    console.log('📚 createFormation called');
    
    const formationData = {
        ...req.body,
        createdBy: req.user.id,
        slug: generateSlug(req.body.title)
    };

    // Valider les données requises
    if (!formationData.title || !formationData.title.trim()) {
        throw ApiError.badRequest('Le titre est requis');
    }

    // Vérifier si le slug existe déjà
    const existingFormation = await Formation.findOne({ slug: formationData.slug });
    if (existingFormation) {
        throw ApiError.badRequest('Une formation avec ce titre existe déjà');
    }

    const formation = await Formation.create(formationData);
    
    // Populer les données de l'utilisateur pour la réponse
    await formation.populate('createdBy', 'firstName lastName email');

    ApiResponse.created(res, formation, 'Formation créée avec succès');
});

/**
 * PUT /api/v1/formations/:id
 * Mettre à jour une formation
 */
export const updateFormation = asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    const formation = await Formation.findById(id);
    if (!formation) {
        throw ApiError.notFound('Formation non trouvée');
    }

    // Vérifier les permissions
    if (req.user.role !== 'admin' && formation.createdBy.toString() !== req.user.id) {
        throw ApiError.forbidden('Vous n\'êtes pas autorisé à modifier cette formation');
    }

    // Mettre à jour le slug si le titre change
    const updateData = { ...req.body };
    if (updateData.title && updateData.title !== formation.title) {
        updateData.slug = generateSlug(updateData.title);
        
        // Vérifier si le nouveau slug existe déjà
        const existingFormation = await Formation.findOne({ 
            slug: updateData.slug,
            _id: { $ne: id }
        });
        
        if (existingFormation) {
            throw ApiError.badRequest('Une formation avec ce titre existe déjà');
        }
    }

    const updatedFormation = await Formation.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
    ).populate('createdBy', 'firstName lastName email');

    ApiResponse.success(res, updatedFormation, 'Formation mise à jour avec succès');
});

/**
 * DELETE /api/v1/formations/:id
 * Supprimer une formation
 */
export const deleteFormation = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const formation = await Formation.findById(id);
    if (!formation) {
        throw ApiError.notFound('Formation non trouvée');
    }

    // Vérifier si la formation a des sessions actives
    const activeSessions = await FormationSession.find({
        formation: id,
        status: { $in: ['planifiee', 'en_cours'] }
    });

    if (activeSessions.length > 0) {
        throw ApiError.badRequest('Impossible de supprimer une formation avec des sessions actives');
    }

    // Supprimer toutes les sessions associées
    await FormationSession.deleteMany({ formation: id });
    
    // Supprimer toutes les inscriptions associées
    await Registration.deleteMany({ formation: id });
    
    // Supprimer la formation
    await Formation.findByIdAndDelete(id);

    ApiResponse.success(res, null, 'Formation supprimée avec succès');
});

/**
 * PATCH /api/v1/formations/:id/publish
 * Publier ou dépublier une formation
 */
export const togglePublish = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { isPublished } = req.body;

    const formation = await Formation.findById(id);
    if (!formation) {
        throw ApiError.notFound('Formation non trouvée');
    }

    formation.isPublished = isPublished;
    await formation.save();

    ApiResponse.success(res, formation, `Formation ${isPublished ? 'publiée' : 'dépubliée'} avec succès`);
});

/**
 * PATCH /api/v1/formations/:id/feature
 * Mettre en avant ou retirer une formation
 */
export const toggleFeature = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { isFeatured } = req.body;

    const formation = await Formation.findById(id);
    if (!formation) {
        throw ApiError.notFound('Formation non trouvée');
    }

    formation.isFeatured = isFeatured;
    await formation.save();

    ApiResponse.success(res, formation, `Formation ${isFeatured ? 'mise en avant' : 'retirée des formations en avant'}`);
});

/**
 * GET /api/v1/formations/:id/statistics
 * Récupérer les statistiques d'une formation
 */
export const getFormationStatistics = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const formation = await Formation.findById(id);
    if (!formation) {
        throw ApiError.notFound('Formation non trouvée');
    }

    // Statistiques en parallèle
    const [
        totalStudents,
        activeStudents,
        completedStudents,
        sessions,
        certificatesIssued,
        totalRevenue
    ] = await Promise.all([
        Registration.countDocuments({ formation: id, status: 'confirme' }),
        Registration.countDocuments({ formation: id, status: 'en_cours' }),
        Registration.countDocuments({ formation: id, status: 'complete' }),
        FormationSession.find({ formation: id }).select('status startDate endDate currentParticipants maxParticipants').lean(),
        Registration.countDocuments({ formation: id, certificateIssued: true }),
        Registration.aggregate([
            { $match: { formation: new mongoose.Types.ObjectId(id), status: 'confirme' } },
            { $group: { _id: null, total: { $sum: '$paymentDetails.amount' } } }
        ])
    ]);

    // Calculer le taux de complétion
    const completionRate = totalStudents > 0 
        ? Math.round((completedStudents / totalStudents) * 100) 
        : 0;

    // Statistiques des sessions
    const sessionsStats = {
        total: sessions.length,
        planifiees: sessions.filter(s => s.status === 'planifiee').length,
        enCours: sessions.filter(s => s.status === 'en_cours').length,
        terminees: sessions.filter(s => s.status === 'terminee').length,
        annulees: sessions.filter(s => s.status === 'annulee').length,
        totalParticipants: sessions.reduce((acc, s) => acc + s.currentParticipants, 0),
        totalCapacity: sessions.reduce((acc, s) => acc + s.maxParticipants, 0)
    };

    const stats = {
        totalStudents,
        activeStudents,
        completedStudents,
        completionRate,
        certificatesIssued,
        totalRevenue: totalRevenue[0]?.total || 0,
        sessions: sessionsStats,
        averageRating: formation.stats?.rating || 0,
        totalSessions: sessions.length
    };

    ApiResponse.success(res, stats, 'Statistiques récupérées avec succès');
});

/**
 * GET /api/v1/formations/:id/students
 * Récupérer les étudiants d'une formation
 */
export const getFormationStudents = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { page = 1, limit = 10, search = '', status } = req.query;

    const formation = await Formation.findById(id);
    if (!formation) {
        throw ApiError.notFound('Formation non trouvée');
    }

    // Construire le filtre
    const filter = { formation: id };
    
    if (search) {
        filter.$or = [
            { userName: { $regex: search, $options: 'i' } },
            { userEmail: { $regex: search, $options: 'i' } },
            { userPhone: { $regex: search, $options: 'i' } }
        ];
    }
    
    if (status) filter.status = status;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Récupérer les inscriptions avec les informations
    const [registrations, total] = await Promise.all([
        Registration.find(filter)
            .populate('session', 'title startDate endDate')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum)
            .lean(),
        Registration.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / limitNum);

    ApiResponse.success(res, {
        data: registrations,
        pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            pages: totalPages,
            hasNext: pageNum < totalPages,
            hasPrev: pageNum > 1
        }
    }, 'Étudiants récupérés avec succès');
});

/**
 * GET /api/v1/formations/:id/sessions
 * Récupérer les sessions d'une formation
 */
export const getFormationSessions = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { page = 1, limit = 10, status, upcoming } = req.query;

    const formation = await Formation.findById(id);
    if (!formation) {
        throw ApiError.notFound('Formation non trouvée');
    }

    // Construire le filtre
    const filter = { formation: id };
    if (status) filter.status = status;
    
    // Pour le public, montrer uniquement les sessions planifiées et en cours
    if (!req.user) {
        filter.status = { $in: ['planifiee', 'en_cours'] };
    }
    
    if (upcoming === 'true') {
        filter.startDate = { $gte: new Date() };
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [sessions, total] = await Promise.all([
        FormationSession.find(filter)
            .populate('instructor', 'firstName lastName email')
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
 * GET /api/v1/formations/check-slug
 * Vérifier si un slug est disponible
 */
export const checkSlugAvailability = asyncHandler(async (req, res) => {
    const { slug } = req.query;
    const { id } = req.params;

    if (!slug) {
        throw ApiError.badRequest('Le slug est requis');
    }

    const query = { slug };
    if (id) {
        query._id = { $ne: id };
    }

    const existing = await Formation.findOne(query);
    
    ApiResponse.success(res, {
        available: !existing,
        slug
    }, 'Vérification du slug effectuée');
});
 

