// src/api/v1/controllers/team.controller.js
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import ApiError from '../utils/apiError.js';
import TeamMember from '../models/TeamMember.model.js';
import mongoose from 'mongoose';

export const createTeamMember = asyncHandler(async (req, res) => {
    console.log('=== CREATE TEAM MEMBER ===');
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    
    try {
        // Vérifier si l'email existe déjà
        const existingMember = await TeamMember.findOne({ email: req.body.email });
        if (existingMember) {
            console.log('Email already exists:', req.body.email);
            throw ApiError.conflict('Un membre avec cet email existe déjà');
        }
        
        // Nettoyer les données avant création
        const cleanData = { ...req.body };
        
        // Supprimer les champs undefined ou null
        Object.keys(cleanData).forEach(key => {
            if (cleanData[key] === undefined || cleanData[key] === null || cleanData[key] === '') {
                delete cleanData[key];
            }
        });
        
        // Nettoyer socialLinks
        if (cleanData.socialLinks) {
            Object.keys(cleanData.socialLinks).forEach(key => {
                if (!cleanData.socialLinks[key]) {
                    delete cleanData.socialLinks[key];
                }
            });
            if (Object.keys(cleanData.socialLinks).length === 0) {
                delete cleanData.socialLinks;
            }
        }
        
        console.log('Cleaned data:', JSON.stringify(cleanData, null, 2));
        
        // Créer le membre
        const member = new TeamMember(cleanData);
        
        // Valider avant sauvegarde
        const validationError = member.validateSync();
        if (validationError) {
            console.error('Validation error:', validationError);
            const errors = Object.values(validationError.errors).map(err => ({
                field: err.path,
                message: err.message
            }));
            throw ApiError.badRequest('Validation error', errors);
        }
        
        await member.save();
        console.log('Team member created successfully:', member._id);
        
        ApiResponse.created(res, member, 'Team member created successfully');
    } catch (error) {
        console.error('Error in createTeamMember:', error);
        if (error.code === 11000) {
            throw ApiError.conflict('Un membre avec cet email existe déjà');
        }
        throw error;
    }
});

export const getTeamMembers = asyncHandler(async (req, res) => {
    console.log('=== GET TEAM MEMBERS ===');
    console.log('Query params:', req.query);
    
    const query = {};
    
    if (req.query.department && req.query.department !== 'all' && req.query.department !== 'undefined') {
        query.department = req.query.department;
    }
    if (req.query.isActive !== undefined && req.query.isActive !== 'all' && req.query.isActive !== 'undefined') {
        query.isActive = req.query.isActive === 'true';
    }
    if (req.query.isFounder !== undefined && req.query.isFounder !== 'all' && req.query.isFounder !== 'undefined') {
        query.isFounder = req.query.isFounder === 'true';
    }
    
    // Recherche textuelle
    if (req.query.search && req.query.search.trim() !== '') {
        query.$or = [
            { firstName: { $regex: req.query.search, $options: 'i' } },
            { lastName: { $regex: req.query.search, $options: 'i' } },
            { email: { $regex: req.query.search, $options: 'i' } },
            { position: { $regex: req.query.search, $options: 'i' } },
            { specialty: { $regex: req.query.search, $options: 'i' } }
        ];
    }
    
    console.log('MongoDB query:', JSON.stringify(query, null, 2));
    
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    try {
        const [data, total] = await Promise.all([
            TeamMember.find(query)
                .sort({ displayOrder: 1, joinedAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            TeamMember.countDocuments(query)
        ]);
        
        console.log(`Found ${total} members, returning ${data.length}`);
        
        ApiResponse.paginated(res, data, {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit)
        });
    } catch (error) {
        console.error('Error in getTeamMembers:', error);
        throw ApiError.internal('Erreur lors de la récupération des membres');
    }
});

export const getTeamMemberById = asyncHandler(async (req, res) => {
    console.log('=== GET TEAM MEMBER BY ID ===');
    console.log('ID:', req.params.id);
    
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        throw ApiError.badRequest('ID de membre invalide');
    }
    
    const member = await TeamMember.findById(req.params.id).lean();
    
    if (!member) {
        throw ApiError.notFound('Team member not found');
    }
    
    ApiResponse.success(res, member);
});

export const updateTeamMember = asyncHandler(async (req, res) => {
    console.log('=== UPDATE TEAM MEMBER ===');
    console.log('ID:', req.params.id);
    console.log('Update data:', JSON.stringify(req.body, null, 2));
    
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        throw ApiError.badRequest('ID de membre invalide');
    }
    
    const member = await TeamMember.findById(req.params.id);
    
    if (!member) {
        throw ApiError.notFound('Team member not found');
    }
    
    // Vérifier l'email si modifié
    if (req.body.email && req.body.email !== member.email) {
        const existingMember = await TeamMember.findOne({ email: req.body.email });
        if (existingMember) {
            throw ApiError.conflict('Un membre avec cet email existe déjà');
        }
    }
    
    // Nettoyer les données
    const updateData = { ...req.body };
    Object.keys(updateData).forEach(key => {
        if (updateData[key] === undefined || updateData[key] === null || updateData[key] === '') {
            delete updateData[key];
        }
    });
    
    // Nettoyer socialLinks
    if (updateData.socialLinks) {
        Object.keys(updateData.socialLinks).forEach(key => {
            if (!updateData.socialLinks[key]) {
                delete updateData.socialLinks[key];
            }
        });
        if (Object.keys(updateData.socialLinks).length === 0) {
            delete updateData.socialLinks;
        }
    }
    
    Object.assign(member, updateData);
    
    const validationError = member.validateSync();
    if (validationError) {
        console.error('Validation error:', validationError);
        const errors = Object.values(validationError.errors).map(err => ({
            field: err.path,
            message: err.message
        }));
        throw ApiError.badRequest('Validation error', errors);
    }
    
    await member.save();
    console.log('Team member updated successfully');
    
    ApiResponse.success(res, member, 'Team member updated successfully');
});

export const deleteTeamMember = asyncHandler(async (req, res) => {
    console.log('=== DELETE TEAM MEMBER ===');
    console.log('ID:', req.params.id);
    
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        throw ApiError.badRequest('ID de membre invalide');
    }
    
    const member = await TeamMember.findById(req.params.id);
    
    if (!member) {
        throw ApiError.notFound('Team member not found');
    }
    
    await member.deleteOne();
    console.log('Team member deleted successfully');
    
    ApiResponse.success(res, null, 'Team member deleted successfully');
});

export const reorderTeamMembers = asyncHandler(async (req, res) => {
    const { orders } = req.body;
    
    if (!orders || !Array.isArray(orders)) {
        throw ApiError.badRequest('Orders array is required');
    }
    
    for (const item of orders) {
        await TeamMember.findByIdAndUpdate(item.id, { displayOrder: item.order });
    }
    
    ApiResponse.success(res, null, 'Team members reordered successfully');
});

export const getActiveTeamMembers = asyncHandler(async (req, res) => {
    const members = await TeamMember.find({ isActive: true })
        .sort({ displayOrder: 1, joinedAt: -1 })
        .lean();
    
    ApiResponse.success(res, members);
});

export const getTeamByDepartment = asyncHandler(async (req, res) => {
    const { department } = req.params;
    
    const members = await TeamMember.find({ department, isActive: true })
        .sort({ displayOrder: 1 })
        .lean();
    
    ApiResponse.success(res, members);
});

export const getDepartments = asyncHandler(async (req, res) => {
    const departments = await TeamMember.distinct('department');
    ApiResponse.success(res, departments);
});