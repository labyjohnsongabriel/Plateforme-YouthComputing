// src/api/v1/controllers/candidature.controller.js
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import ApiError from '../utils/apiError.js';
import Recrutement from '../models/Recrutement.model.js';
import Candidature from '../models/Candidature.model.js';
import paginate from '../utils/paginate.js';

// Postuler à une offre
export const postuler = asyncHandler(async (req, res) => {
    const { offreId } = req.params;
    
    // Vérifier que l'offre existe et est publiée
    const offre = await Recrutement.findOne({
        _id: offreId,
        isPublished: true,
        dateLimite: { $gte: new Date() }
    });
    
    if (!offre) {
        throw ApiError.notFound('Offre non trouvée ou expirée');
    }
    
    // Vérifier si le candidat a déjà postulé
    const existingCandidature = await Candidature.findOne({
        recrutement: offreId,
        email: req.body.email
    });
    
    if (existingCandidature) {
        throw ApiError.badRequest('Vous avez déjà postulé à cette offre');
    }
    
    // Gestion du CV
    let cvData = null;
    if (req.file) {
        cvData = {
            url: `/uploads/${req.file.filename}`,
            publicId: req.file.filename,
            originalName: req.file.originalname
        };
    } else if (req.body.cvUrl) {
        cvData = { url: req.body.cvUrl, publicId: null };
    } else {
        throw ApiError.badRequest('Le CV est requis');
    }
    
    // Créer la candidature
    const candidature = await Candidature.create({
        recrutement: offreId,
        ...req.body,
        cv: cvData
    });
    
    // Incrémenter le compteur de candidatures
    offre.candidaturesCount += 1;
    await offre.save();
    
    ApiResponse.created(res, candidature, 'Candidature envoyée avec succès');
});

// Récupérer mes candidatures
export const getMesCandidatures = asyncHandler(async (req, res) => {
    const { email } = req.params;
    
    const candidatures = await Candidature.find({ email: email.toLowerCase() })
        .populate('recrutement', 'titre slug type localisation')
        .sort({ createdAt: -1 });
    
    ApiResponse.success(res, candidatures);
});

// Récupérer toutes les candidatures (admin)
export const getAllCandidatures = asyncHandler(async (req, res) => {
    const query = {};
    
    if (req.query.status && req.query.status !== 'all') {
        query.status = req.query.status;
    }
    if (req.query.search) {
        query.$or = [
            { nom: { $regex: req.query.search, $options: 'i' } },
            { prenom: { $regex: req.query.search, $options: 'i' } },
            { email: { $regex: req.query.search, $options: 'i' } }
        ];
    }
    
    const result = await paginate(Candidature, query, {
        page: req.query.page ? parseInt(req.query.page) : 1,
        limit: req.query.limit ? parseInt(req.query.limit) : 20,
        sort: { createdAt: -1 },
        populate: 'recrutement'
    });
    
    ApiResponse.paginated(res, result.data, result.pagination);
});

// Récupérer une candidature par ID
export const getCandidatureById = asyncHandler(async (req, res) => {
    const candidature = await Candidature.findById(req.params.id)
        .populate('recrutement', 'titre slug type localisation');
    
    if (!candidature) {
        throw ApiError.notFound('Candidature non trouvée');
    }
    
    ApiResponse.success(res, candidature);
});

// Mettre à jour le statut d'une candidature
export const updateCandidatureStatus = asyncHandler(async (req, res) => {
    const { status } = req.body;
    const validStatuses = ['en_attente', 'acceptee', 'refusee', 'entretien'];
    
    if (!validStatuses.includes(status)) {
        throw ApiError.badRequest('Statut invalide');
    }
    
    const candidature = await Candidature.findById(req.params.id);
    if (!candidature) {
        throw ApiError.notFound('Candidature non trouvée');
    }
    
    candidature.status = status;
    await candidature.save();
    
    ApiResponse.success(res, candidature, `Statut mis à jour : ${status}`);
});

// Supprimer une candidature
export const deleteCandidature = asyncHandler(async (req, res) => {
    const candidature = await Candidature.findById(req.params.id);
    
    if (!candidature) {
        throw ApiError.notFound('Candidature non trouvée');
    }
    
    await candidature.deleteOne();
    
    ApiResponse.success(res, null, 'Candidature supprimée');
});