// src/api/v1/controllers/project.controller.js
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import ApiError from '../utils/apiError.js';
import { Project } from '../models/index.js';
import paginate from '../utils/paginate.js';
import { generateUniqueSlug } from '../utils/slugify.js';

// Helper function to clean request body
const cleanProjectData = (data) => {
  const cleaned = { ...data };
  
  // Remove undefined values
  Object.keys(cleaned).forEach(key => {
    if (cleaned[key] === undefined || cleaned[key] === null) {
      delete cleaned[key];
    }
  });
  
  // Clean arrays
  if (cleaned.objectives && (!Array.isArray(cleaned.objectives) || cleaned.objectives.length === 0)) {
    delete cleaned.objectives;
  }
  
  if (cleaned.teamMembers && (!Array.isArray(cleaned.teamMembers) || cleaned.teamMembers.length === 0)) {
    delete cleaned.teamMembers;
  }
  
  if (cleaned.gallery && (!Array.isArray(cleaned.gallery) || cleaned.gallery.length === 0)) {
    delete cleaned.gallery;
  }
  
  // Convert budget to number if exists
  if (cleaned.budget !== undefined && cleaned.budget !== '') {
    cleaned.budget = Number(cleaned.budget);
  } else {
    delete cleaned.budget;
  }
  
  return cleaned;
};

export const createProject = asyncHandler(async (req, res) => {
  console.log('Creating project with data:', JSON.stringify(req.body, null, 2));
  
  // Nettoyer les données
  const cleanedData = cleanProjectData(req.body);
  
  // Générer le slug
  const slug = await generateUniqueSlug(Project, cleanedData.title);
  
  // Créer le projet
  const project = new Project({
    ...cleanedData,
    slug,
    createdBy: req.userId,
  });
  
  // Valider le modèle avant sauvegarde
  const validationError = project.validateSync();
  if (validationError) {
    console.error('Validation error:', validationError);
    throw ApiError.badRequest(`Validation error: ${Object.values(validationError.errors).map(e => e.message).join(', ')}`);
  }
  
  await project.save();
  
  // Populer les relations
  if (project.teamMembers && project.teamMembers.length > 0) {
    await project.populate('teamMembers', 'name role photo');
  }
  
  ApiResponse.created(res, project, 'Project created successfully');
});

export const getProjects = asyncHandler(async (req, res) => {
  const query = {};
  
  // Pour l'admin, montrer tous les projets, pour le public seulement les publiés
  if (!req.userId) {
    query.isPublished = true;
  }
  
  if (req.query.category && req.query.category !== 'all') {
    query.category = req.query.category;
  }
  if (req.query.year) {
    query.year = parseInt(req.query.year);
  }
  if (req.query.status && req.query.status !== 'all') {
    query.status = req.query.status;
  }
  if (req.query.isFeatured !== undefined && req.query.isFeatured !== '') {
    query.isFeatured = req.query.isFeatured === 'true';
  }
  if (req.query.isPublished !== undefined && req.query.isPublished !== '') {
    query.isPublished = req.query.isPublished === 'true';
  }
  if (req.query.search) {
    query.$or = [
      { title: { $regex: req.query.search, $options: 'i' } },
      { description: { $regex: req.query.search, $options: 'i' } },
    ];
  }
  
  const result = await paginate(Project, query, {
    page: req.query.page ? parseInt(req.query.page) : 1,
    limit: req.query.limit ? parseInt(req.query.limit) : 10,
    sort: req.query.sort ? req.query.sort : { year: -1, createdAt: -1 },
    populate: req.userId ? 'teamMembers' : '',
  });
  
  ApiResponse.paginated(res, result.data, result.pagination);
});

// ✅ CORRECTION : Récupérer un projet par slug
export const getProjectBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  
  console.log('=== getProjectBySlug ===');
  console.log('Searching for slug:', slug);
  console.log('User ID:', req.userId || 'public');
  
  if (!slug) {
    throw ApiError.badRequest('Slug is required');
  }
  
  // Construire la requête
  const query = { slug: slug };
  
  // Pour le public, ne montrer que les projets publiés
  if (!req.userId) {
    query.isPublished = true;
  }
  
  console.log('Query:', JSON.stringify(query, null, 2));
  
  // Chercher le projet
  const project = await Project.findOne(query)
    .populate('teamMembers', 'name role photo linkedin')
    .populate('createdBy', 'firstName lastName email');
  
  console.log('Project found:', project ? 'Yes' : 'No');
  
  if (!project) {
    throw ApiError.notFound('Project not found');
  }
  
  // Incrémenter les vues (optionnel)
  try {
    project.views = (project.views || 0) + 1;
    await project.save();
  } catch (err) {
    console.error('Error incrementing views:', err);
    // Ne pas bloquer la réponse
  }
  
  ApiResponse.success(res, project);
});

export const getProjectById = asyncHandler(async (req, res) => {
  const query = { _id: req.params.id };
  
  // Pour le public, ne montrer que les projets publiés
  if (!req.userId) {
    query.isPublished = true;
  }
  
  const project = await Project.findById(req.params.id)
    .populate('teamMembers', 'name role photo linkedin')
    .populate('createdBy', 'firstName lastName email');
  
  if (!project) {
    throw ApiError.notFound('Project not found');
  }
  
  // Vérification supplémentaire pour les non-admin
  if (!req.userId && !project.isPublished) {
    throw ApiError.notFound('Project not found');
  }
  
  ApiResponse.success(res, project);
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  
  if (!project) {
    throw ApiError.notFound('Project not found');
  }
  
  // Nettoyer les données
  const cleanedData = cleanProjectData(req.body);
  
  if (cleanedData.title && cleanedData.title !== project.title) {
    cleanedData.slug = await generateUniqueSlug(Project, cleanedData.title);
  }
  
  Object.assign(project, cleanedData);
  
  // Valider avant sauvegarde
  const validationError = project.validateSync();
  if (validationError) {
    throw ApiError.badRequest(`Validation error: ${Object.values(validationError.errors).map(e => e.message).join(', ')}`);
  }
  
  await project.save();
  
  if (project.teamMembers && project.teamMembers.length > 0) {
    await project.populate('teamMembers', 'name role photo');
  }
  
  ApiResponse.success(res, project, 'Project updated successfully');
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  
  if (!project) {
    throw ApiError.notFound('Project not found');
  }
  
  await project.deleteOne();
  
  ApiResponse.success(res, null, 'Project deleted successfully');
});

export const publishProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  
  if (!project) {
    throw ApiError.notFound('Project not found');
  }
  
  project.isPublished = true;
  await project.save();
  
  ApiResponse.success(res, project, 'Project published successfully');
});

export const unpublishProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  
  if (!project) {
    throw ApiError.notFound('Project not found');
  }
  
  project.isPublished = false;
  await project.save();
  
  ApiResponse.success(res, project, 'Project unpublished successfully');
});

export const featureProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  
  if (!project) {
    throw ApiError.notFound('Project not found');
  }
  
  project.isFeatured = true;
  await project.save();
  
  ApiResponse.success(res, project, 'Project featured successfully');
});

export const unfeatureProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  
  if (!project) {
    throw ApiError.notFound('Project not found');
  }
  
  project.isFeatured = false;
  await project.save();
  
  ApiResponse.success(res, project, 'Project unfeatured successfully');
});

export const getProjectsByCategory = asyncHandler(async (req, res) => {
  const { category } = req.params;
  
  const query = { category, isPublished: true };
  
  const result = await paginate(Project, query, {
    page: req.query.page ? parseInt(req.query.page) : 1,
    limit: req.query.limit ? parseInt(req.query.limit) : 10,
    sort: { year: -1 },
    populate: 'teamMembers',
  });
  
  ApiResponse.paginated(res, result.data, result.pagination);
});

export const getFeaturedProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find({ isFeatured: true, isPublished: true })
    .sort({ year: -1 })
    .limit(parseInt(req.query.limit) || 6)
    .populate('teamMembers', 'name');
  
  ApiResponse.success(res, projects);
});

export const getProjectsByYear = asyncHandler(async (req, res) => {
  const { year } = req.params;
  
  const projects = await Project.find({ year: parseInt(year), isPublished: true })
    .sort({ createdAt: -1 })
    .populate('teamMembers', 'name');
  
  ApiResponse.success(res, projects);
});

export const getProjectYears = asyncHandler(async (req, res) => {
  const years = await Project.distinct('year', { isPublished: true });
  years.sort((a, b) => b - a);
  
  ApiResponse.success(res, years);
});