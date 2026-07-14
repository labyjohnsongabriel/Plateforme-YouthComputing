// src/api/v1/controllers/testimonial.controller.js
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import ApiError from '../utils/apiError.js';
import Testimonial from '../models/Testimonial.model.js';
import paginate from '../utils/paginate.js';

export const createTestimonial = asyncHandler(async (req, res) => {
    console.log('Creating testimonial with data:', JSON.stringify(req.body, null, 2));
    
    // Nettoyer les données
    const cleanData = { ...req.body };
    
    // Supprimer les champs vides
    Object.keys(cleanData).forEach(key => {
        if (cleanData[key] === '' || cleanData[key] === null || cleanData[key] === undefined) {
            delete cleanData[key];
        }
    });
    
    // S'assurer que rating est un nombre
    if (cleanData.rating) {
        cleanData.rating = parseInt(cleanData.rating);
    }
    
    const testimonial = new Testimonial(cleanData);
    
    // Valider avant sauvegarde
    const validationError = testimonial.validateSync();
    if (validationError) {
        console.error('Validation error:', validationError);
        const errors = Object.values(validationError.errors).map(err => ({
            field: err.path,
            message: err.message
        }));
        throw ApiError.badRequest('Validation error', errors);
    }
    
    await testimonial.save();
    console.log('Testimonial created successfully:', testimonial._id);
    
    ApiResponse.created(res, testimonial, 'Témoignage créé avec succès');
});

export const getTestimonials = asyncHandler(async (req, res) => {
    const query = {};
    
    if (req.query.isPublished !== undefined && req.query.isPublished !== 'all') {
        query.isPublished = req.query.isPublished === 'true';
    }
    if (req.query.isFeatured !== undefined && req.query.isFeatured !== 'all') {
        query.isFeatured = req.query.isFeatured === 'true';
    }
    if (req.query.minRating) {
        query.rating = { $gte: parseInt(req.query.minRating) };
    }
    if (req.query.search) {
        query.$or = [
            { author: { $regex: req.query.search, $options: 'i' } },
            { content: { $regex: req.query.search, $options: 'i' } },
        ];
    }
    
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const [data, total] = await Promise.all([
        Testimonial.find(query)
            .sort({ order: 1, createdAt: -1 })
            .skip(skip)
            .limit(limit),
        Testimonial.countDocuments(query)
    ]);
    
    ApiResponse.paginated(res, data, {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
    });
});

export const getTestimonialById = asyncHandler(async (req, res) => {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) {
        throw ApiError.notFound('Témoignage non trouvé');
    }
    ApiResponse.success(res, testimonial);
});

export const getFeaturedTestimonials = asyncHandler(async (req, res) => {
    const limit = parseInt(req.query.limit) || 6;
    const testimonials = await Testimonial.find({ isPublished: true, isFeatured: true })
        .sort({ order: 1, createdAt: -1 })
        .limit(limit);
    ApiResponse.success(res, testimonials);
});

export const updateTestimonial = asyncHandler(async (req, res) => {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) {
        throw ApiError.notFound('Témoignage non trouvé');
    }
    
    // Nettoyer les données
    const updateData = { ...req.body };
    Object.keys(updateData).forEach(key => {
        if (updateData[key] === '' || updateData[key] === null) {
            delete updateData[key];
        }
    });
    
    if (updateData.rating) {
        updateData.rating = parseInt(updateData.rating);
    }
    
    Object.assign(testimonial, updateData);
    await testimonial.save();
    
    ApiResponse.success(res, testimonial, 'Témoignage mis à jour');
});

export const deleteTestimonial = asyncHandler(async (req, res) => {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) {
        throw ApiError.notFound('Témoignage non trouvé');
    }
    await testimonial.deleteOne();
    ApiResponse.success(res, null, 'Témoignage supprimé');
});

export const togglePublish = asyncHandler(async (req, res) => {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) {
        throw ApiError.notFound('Témoignage non trouvé');
    }
    testimonial.isPublished = !testimonial.isPublished;
    await testimonial.save();
    ApiResponse.success(res, testimonial, `Témoignage ${testimonial.isPublished ? 'publié' : 'dépublié'}`);
});

export const toggleFeature = asyncHandler(async (req, res) => {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) {
        throw ApiError.notFound('Témoignage non trouvé');
    }
    testimonial.isFeatured = !testimonial.isFeatured;
    await testimonial.save();
    ApiResponse.success(res, testimonial, `Témoignage ${testimonial.isFeatured ? 'mis en avant' : 'retiré des favoris'}`);
});