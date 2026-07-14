// src/api/v1/controllers/activity.controller.js
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import ApiError from '../utils/apiError.js';
import { Activity } from '../models/index.js';
import paginate from '../utils/paginate.js';
import logger from '../utils/logger.js';

/**
 * GET /api/v1/activities
 * Récupère la liste des activités
 */
export const getActivities = asyncHandler(async (req, res) => {
  const { 
    page = 1, 
    limit = 10, 
    type, 
    status, 
    search,
    sort = 'startDate',
    order = 'asc'
  } = req.query;

  const query = {};

  if (type && type !== 'all') {
    query.type = type;
  }
  
  if (status && status !== 'all') {
    query.status = status;
  }
  
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } },
    ];
  }

  const sortOptions = {};
  sortOptions[sort] = order === 'desc' ? -1 : 1;

  const result = await paginate(Activity, query, {
    page: parseInt(page),
    limit: parseInt(limit),
    sort: sortOptions,
    populate: [
      { path: 'organizer', select: 'firstName lastName email avatar' },
      { path: 'speakers', select: 'firstName lastName email avatar' }
    ],
    select: '-__v',
  });

  ApiResponse.success(res, result.data, {
    pagination: result.pagination,
    filters: { type, status, search }
  });
});

/**
 * GET /api/v1/activities/:id
 * Récupère une activité par son ID
 */
export const getActivityById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const activity = await Activity.findById(id)
    .populate('organizer', 'firstName lastName email avatar')
    .populate('speakers', 'firstName lastName email avatar');

  if (!activity) {
    throw ApiError.notFound('Activité non trouvée');
  }

  ApiResponse.success(res, activity);
});

/**
 * POST /api/v1/activities
 * Crée une nouvelle activité
 */
export const createActivity = asyncHandler(async (req, res) => {
  const activityData = {
    ...req.body,
    organizer: req.user._id,
  };

  // Vérifier les dates
  if (activityData.startDate && activityData.endDate) {
    if (new Date(activityData.startDate) > new Date(activityData.endDate)) {
      throw ApiError.badRequest('La date de début doit être avant la date de fin');
    }
  }

  const activity = new Activity(activityData);
  await activity.save();

  const populatedActivity = await Activity.findById(activity._id)
    .populate('organizer', 'firstName lastName email avatar')
    .populate('speakers', 'firstName lastName email avatar');

  ApiResponse.created(res, populatedActivity, 'Activité créée avec succès');
});

/**
 * PUT /api/v1/activities/:id
 * Met à jour une activité
 */
export const updateActivity = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const activity = await Activity.findById(id);
  if (!activity) {
    throw ApiError.notFound('Activité non trouvée');
  }

  // Vérifier les permissions
  if (activity.organizer.toString() !== req.user._id.toString() && 
      req.user.role !== 'admin' && req.user.role !== 'super_admin') {
    throw ApiError.forbidden('Vous n\'avez pas les permissions pour modifier cette activité');
  }

  // Vérifier les dates
  if (req.body.startDate && req.body.endDate) {
    if (new Date(req.body.startDate) > new Date(req.body.endDate)) {
      throw ApiError.badRequest('La date de début doit être avant la date de fin');
    }
  }

  Object.assign(activity, req.body);
  await activity.save();

  const populatedActivity = await Activity.findById(activity._id)
    .populate('organizer', 'firstName lastName email avatar')
    .populate('speakers', 'firstName lastName email avatar');

  ApiResponse.success(res, populatedActivity, 'Activité mise à jour avec succès');
});

/**
 * DELETE /api/v1/activities/:id
 * Supprime une activité
 */
export const deleteActivity = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const activity = await Activity.findById(id);
  if (!activity) {
    throw ApiError.notFound('Activité non trouvée');
  }

  // Vérifier les permissions
  if (activity.organizer.toString() !== req.user._id.toString() && 
      req.user.role !== 'admin' && req.user.role !== 'super_admin') {
    throw ApiError.forbidden('Vous n\'avez pas les permissions pour supprimer cette activité');
  }

  await activity.deleteOne();

  ApiResponse.success(res, null, 'Activité supprimée avec succès');
});

/**
 * PATCH /api/v1/activities/:id/status
 * Met à jour le statut d'une activité
 */
export const updateActivityStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    throw ApiError.badRequest('Le statut est requis');
  }

  const validStatuses = ['planifiee', 'en_cours', 'terminee', 'annulee'];
  if (!validStatuses.includes(status)) {
    throw ApiError.badRequest('Statut invalide');
  }

  const activity = await Activity.findById(id);
  if (!activity) {
    throw ApiError.notFound('Activité non trouvée');
  }

  // Vérifier les permissions
  if (activity.organizer.toString() !== req.user._id.toString() && 
      req.user.role !== 'admin' && req.user.role !== 'super_admin') {
    throw ApiError.forbidden('Vous n\'avez pas les permissions pour modifier cette activité');
  }

  activity.status = status;
  await activity.save();

  ApiResponse.success(res, activity, 'Statut mis à jour avec succès');
});

/**
 * PATCH /api/v1/activities/:id/publish
 * Publie ou dépublie une activité
 */
export const togglePublish = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isPublished } = req.body;

  const activity = await Activity.findById(id);
  if (!activity) {
    throw ApiError.notFound('Activité non trouvée');
  }

  // Vérifier les permissions
  if (activity.organizer.toString() !== req.user._id.toString() && 
      req.user.role !== 'admin' && req.user.role !== 'super_admin') {
    throw ApiError.forbidden('Vous n\'avez pas les permissions pour modifier cette activité');
  }

  activity.isPublished = isPublished !== undefined ? isPublished : !activity.isPublished;
  await activity.save();

  ApiResponse.success(res, activity, 
    activity.isPublished ? 'Activité publiée avec succès' : 'Activité dépubliée avec succès'
  );
});