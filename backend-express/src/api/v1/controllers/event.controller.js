// src/api/v1/controllers/event.controller.js
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import ApiError from '../utils/apiError.js';
import { Event } from '../models/index.js';
import { generateUniqueSlug } from '../utils/slugify.js';

export const createEvent = asyncHandler(async (req, res) => {
  console.log('📅 createEvent called');
  console.log('Request body:', req.body);
  
  const slug = await generateUniqueSlug(Event, req.body.title);
  const event = new Event({
    ...req.body,
    slug,
    organizer: req.userId,
    currentAttendees: 0,
  });
  await event.save();
  
  ApiResponse.created(res, event, 'Événement créé avec succès');
});

export const getEvents = asyncHandler(async (req, res) => {
  console.log('📅 getEvents called');
  
  const query = {};
  
  if (req.query.isPublished !== undefined) {
    query.isPublished = req.query.isPublished === 'true';
  } else {
    query.isPublished = true;
  }
  
  if (req.query.eventType) query.eventType = req.query.eventType;
  if (req.query.isFeatured === 'true') query.isFeatured = true;
  if (req.query.upcoming === 'true') {
    query.startDatetime = { $gte: new Date() };
  }
  
  if (req.query.search) {
    query.$or = [
      { title: { $regex: req.query.search, $options: 'i' } },
      { description: { $regex: req.query.search, $options: 'i' } }
    ];
  }
  
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;
  
  const [events, total] = await Promise.all([
    Event.find(query)
      .populate('organizer', 'firstName lastName email')
      .sort({ startDatetime: 1 })
      .skip(skip)
      .limit(limit),
    Event.countDocuments(query)
  ]);
  
  res.json({
    success: true,
    data: events,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  });
});

export const getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id)
    .populate('organizer', 'firstName lastName email');
  
  if (!event) {
    throw ApiError.notFound('Événement non trouvé');
  }
  
  ApiResponse.success(res, event);
});

export const getEventBySlug = asyncHandler(async (req, res) => {
  const event = await Event.findOne({ slug: req.params.slug })
    .populate('organizer', 'firstName lastName email');
  
  if (!event) {
    throw ApiError.notFound('Événement non trouvé');
  }
  
  ApiResponse.success(res, event);
});

export const getUpcomingEvents = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 6;
  
  const events = await Event.find({
    isPublished: true,
    startDatetime: { $gte: new Date() }
  })
    .sort({ startDatetime: 1 })
    .limit(limit)
    .populate('organizer', 'firstName lastName');
  
  ApiResponse.success(res, events);
});

export const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  
  if (!event) {
    throw ApiError.notFound('Événement non trouvé');
  }
  
  if (req.body.title && req.body.title !== event.title) {
    req.body.slug = await generateUniqueSlug(Event, req.body.title, event._id);
  }
  
  Object.assign(event, req.body);
  await event.save();
  
  ApiResponse.success(res, event, 'Événement mis à jour');
});

export const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  
  if (!event) {
    throw ApiError.notFound('Événement non trouvé');
  }
  
  await event.deleteOne();
  
  ApiResponse.success(res, null, 'Événement supprimé');
});

export const publishEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  
  if (!event) {
    throw ApiError.notFound('Événement non trouvé');
  }
  
  event.isPublished = true;
  await event.save();
  
  ApiResponse.success(res, event, 'Événement publié');
});

export const unpublishEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  
  if (!event) {
    throw ApiError.notFound('Événement non trouvé');
  }
  
  event.isPublished = false;
  await event.save();
  
  ApiResponse.success(res, event, 'Événement dépublié');
});

export const featureEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  
  if (!event) {
    throw ApiError.notFound('Événement non trouvé');
  }
  
  event.isFeatured = true;
  await event.save();
  
  ApiResponse.success(res, event, 'Événement mis en avant');
});

export const unfeatureEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  
  if (!event) {
    throw ApiError.notFound('Événement non trouvé');
  }
  
  event.isFeatured = false;
  await event.save();
  
  ApiResponse.success(res, event, 'Événement retiré des favoris');
});