// src/api/v1/controllers/recrutement.controller.js
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import ApiError from '../utils/apiError.js';
import Recrutement from '../models/Recrutement.model.js';
import Candidature from '../models/Candidature.model.js';
import paginate from '../utils/paginate.js';

// Créer une offre
export const createOffre = asyncHandler(async (req, res) => {
    console.log('Creating offre with data:', JSON.stringify(req.body, null, 2));
    
    const offre = new Recrutement({
        ...req.body,
        createdBy: req.userId,
    });
    
    await offre.save();
    await offre.populate('createdBy', 'firstName lastName email');
    
    ApiResponse.created(res, offre, 'Offre créée avec succès');
});

// Récupérer les offres (admin)
export const getAdminOffres = asyncHandler(async (req, res) => {
    const query = {};
    
    if (req.query.type && req.query.type !== 'all') {
        query.type = req.query.type;
    }
    if (req.query.departement && req.query.departement !== 'all') {
        query.departement = req.query.departement;
    }
    if (req.query.search) {
        query.titre = { $regex: req.query.search, $options: 'i' };
    }
    
    const result = await paginate(Recrutement, query, {
        page: req.query.page ? parseInt(req.query.page) : 1,
        limit: req.query.limit ? parseInt(req.query.limit) : 10,
        sort: { createdAt: -1 },
        populate: 'createdBy',
    });
    
    ApiResponse.paginated(res, result.data, result.pagination);
});

// Récupérer les offres (public)
export const getOffres = asyncHandler(async (req, res) => {
    const query = { isPublished: true };
    
    if (req.query.type && req.query.type !== 'all') {
        query.type = req.query.type;
    }
    if (req.query.departement && req.query.departement !== 'all') {
        query.departement = req.query.departement;
    }
    if (req.query.remote !== undefined && req.query.remote !== 'all') {
        query.remote = req.query.remote === 'true';
    }
    if (req.query.search) {
        query.titre = { $regex: req.query.search, $options: 'i' };
    }
    
    const result = await paginate(Recrutement, query, {
        page: req.query.page ? parseInt(req.query.page) : 1,
        limit: req.query.limit ? parseInt(req.query.limit) : 10,
        sort: { createdAt: -1 },
    });
    
    ApiResponse.paginated(res, result.data, result.pagination);
});

// Récupérer les offres urgentes
export const getUrgentOffres = asyncHandler(async (req, res) => {
    const offres = await Recrutement.find({
        isPublished: true,
        isUrgent: true,
        dateLimite: { $gte: new Date() }
    }).limit(parseInt(req.query.limit) || 3);
    
    ApiResponse.success(res, offres);
});

// Récupérer une offre par slug
export const getOffreBySlug = asyncHandler(async (req, res) => {
    const offre = await Recrutement.findOne({ slug: req.params.slug, isPublished: true });
    
    if (!offre) {
        throw ApiError.notFound('Offre non trouvée');
    }
    
    ApiResponse.success(res, offre);
});

// Récupérer une offre par ID
export const getOffreById = asyncHandler(async (req, res) => {
    const offre = await Recrutement.findById(req.params.id);
    
    if (!offre) {
        throw ApiError.notFound('Offre non trouvée');
    }
    
    ApiResponse.success(res, offre);
});

// Mettre à jour une offre
export const updateOffre = asyncHandler(async (req, res) => {
    const offre = await Recrutement.findById(req.params.id);
    
    if (!offre) {
        throw ApiError.notFound('Offre non trouvée');
    }
    
    Object.assign(offre, req.body);
    await offre.save();
    
    ApiResponse.success(res, offre, 'Offre mise à jour');
});

// Supprimer une offre
export const deleteOffre = asyncHandler(async (req, res) => {
    const offre = await Recrutement.findById(req.params.id);
    
    if (!offre) {
        throw ApiError.notFound('Offre non trouvée');
    }
    
    await offre.deleteOne();
    
    ApiResponse.success(res, null, 'Offre supprimée');
});

// Publier/Dépublier
export const togglePublish = asyncHandler(async (req, res) => {
    const offre = await Recrutement.findById(req.params.id);
    
    if (!offre) {
        throw ApiError.notFound('Offre non trouvée');
    }
    
    offre.isPublished = !offre.isPublished;
    await offre.save();
    
    ApiResponse.success(res, offre, offre.isPublished ? 'Offre publiée' : 'Offre dépubliée');
});

// Marquer urgent
export const toggleUrgent = asyncHandler(async (req, res) => {
    const offre = await Recrutement.findById(req.params.id);
    
    if (!offre) {
        throw ApiError.notFound('Offre non trouvée');
    }
    
    offre.isUrgent = !offre.isUrgent;
    await offre.save();
    
    ApiResponse.success(res, offre, offre.isUrgent ? 'Offre marquée urgente' : 'Offre retirée des urgences');
});

// Mettre en avant
export const toggleFeatured = asyncHandler(async (req, res) => {
    const offre = await Recrutement.findById(req.params.id);
    
    if (!offre) {
        throw ApiError.notFound('Offre non trouvée');
    }
    
    offre.isFeatured = !offre.isFeatured;
    await offre.save();
    
    ApiResponse.success(res, offre, offre.isFeatured ? 'Offre mise en avant' : 'Offre retirée des favoris');
});

// Récupérer les candidatures d'une offre
export const getCandidatures = asyncHandler(async (req, res) => {
    const candidatures = await Candidature.find({ recrutement: req.params.id })
        .sort({ createdAt: -1 });
    
    const stats = {
        total: candidatures.length,
        en_attente: candidatures.filter(c => c.status === 'en_attente').length,
        acceptees: candidatures.filter(c => c.status === 'acceptee').length,
        refusees: candidatures.filter(c => c.status === 'refusee').length,
        entretien: candidatures.filter(c => c.status === 'entretien').length,
    };
    
    ApiResponse.success(res, { candidatures, stats });
});

// Statistiques
export const getStats = asyncHandler(async (req, res) => {
    const total = await Recrutement.countDocuments();
    const published = await Recrutement.countDocuments({ isPublished: true });
    const urgent = await Recrutement.countDocuments({ isUrgent: true, isPublished: true });
    const featured = await Recrutement.countDocuments({ isFeatured: true, isPublished: true });
    const totalCandidatures = await Candidature.countDocuments();
    
    ApiResponse.success(res, {
        total,
        published,
        urgent,
        featured,
        totalCandidatures,
    });
});