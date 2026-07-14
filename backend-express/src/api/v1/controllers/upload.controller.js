// src/api/v1/controllers/upload.controller.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import ApiResponse from '../utils/apiResponse.js';
import ApiError from '../utils/apiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration des chemins
const UPLOAD_DIRS = {
  default: 'uploads',
  avatar: 'uploads/avatars',
  article: 'uploads/articles',
  project: 'uploads/projects',
  team: 'uploads/team',
};

// Helper pour générer l'URL publique
const getPublicUrl = (req, filename, type = 'default') => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const uploadPath = UPLOAD_DIRS[type] || UPLOAD_DIRS.default;
  return `${baseUrl}/${uploadPath}/${filename}`;
};

// Helper pour supprimer un fichier
const deleteFileFromSystem = (filepath) => {
  if (fs.existsSync(filepath)) {
    fs.unlinkSync(filepath);
    return true;
  }
  return false;
};

/**
 * Uploader une image générique
 */
export const uploadSingleImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest('Aucun fichier téléchargé');
  }

  const file = req.file;
  const url = getPublicUrl(req, file.filename, 'default');

  ApiResponse.created(res, {
    url,
    filename: file.filename,
    originalName: file.originalname,
    size: file.size,
    mimetype: file.mimetype,
  }, 'Image uploaded successfully');
});

/**
 * Uploader un avatar
 */
export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest('Aucun fichier téléchargé');
  }

  const file = req.file;
  
  // Supprimer l'ancien avatar si existant (optionnel)
  if (req.body.oldAvatar) {
    const oldAvatarPath = path.join(process.cwd(), 'uploads/avatars', path.basename(req.body.oldAvatar));
    deleteFileFromSystem(oldAvatarPath);
  }

  const url = getPublicUrl(req, file.filename, 'avatar');

  ApiResponse.created(res, {
    url,
    filename: file.filename,
    size: file.size,
  }, 'Avatar uploaded successfully');
});

/**
 * Uploader une image d'article
 */
export const uploadArticleImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest('Aucun fichier téléchargé');
  }

  const file = req.file;
  const url = getPublicUrl(req, file.filename, 'article');

  ApiResponse.created(res, {
    url,
    filename: file.filename,
    originalName: file.originalname,
    size: file.size,
    alt: req.body.alt || '',
    caption: req.body.caption || '',
  }, 'Article image uploaded successfully');
});

/**
 * Uploader une image de projet
 */
export const uploadProjectImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest('Aucun fichier téléchargé');
  }

  const file = req.file;
  const url = getPublicUrl(req, file.filename, 'project');
  
  // Déterminer le type d'image (cover ou gallery)
  const imageType = req.body.type || 'gallery';

  ApiResponse.created(res, {
    url,
    filename: file.filename,
    originalName: file.originalname,
    size: file.size,
    type: imageType,
    projectId: req.body.projectId || null,
  }, 'Project image uploaded successfully');
});

/**
 * Uploader une photo d'équipe
 */
export const uploadTeamPhoto = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest('Aucun fichier téléchargé');
  }

  const file = req.file;
  const url = getPublicUrl(req, file.filename, 'team');

  ApiResponse.created(res, {
    url,
    filename: file.filename,
    originalName: file.originalname,
    size: file.size,
    memberName: req.body.memberName || '',
    role: req.body.role || '',
  }, 'Team photo uploaded successfully');
});

/**
 * Uploader plusieurs images
 */
export const uploadMultipleImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw ApiError.badRequest('Aucun fichier téléchargé');
  }

  const files = req.files;
  const uploadedImages = files.map(file => ({
    url: getPublicUrl(req, file.filename, 'default'),
    filename: file.filename,
    originalName: file.originalname,
    size: file.size,
  }));

  ApiResponse.created(res, {
    count: uploadedImages.length,
    images: uploadedImages,
  }, `${uploadedImages.length} images uploaded successfully`);
});

/**
 * Supprimer un fichier
 */
export const deleteFile = asyncHandler(async (req, res) => {
  const { url, type = 'default' } = req.body;

  if (!url) {
    throw ApiError.badRequest('URL du fichier requise');
  }

  // Extraire le nom du fichier de l'URL
  const filename = path.basename(url);
  
  // Déterminer le dossier en fonction du type ou de l'URL
  let folder = UPLOAD_DIRS[type];
  if (!folder) {
    if (url.includes('/avatars/')) folder = UPLOAD_DIRS.avatar;
    else if (url.includes('/articles/')) folder = UPLOAD_DIRS.article;
    else if (url.includes('/projects/')) folder = UPLOAD_DIRS.project;
    else if (url.includes('/team/')) folder = UPLOAD_DIRS.team;
    else folder = UPLOAD_DIRS.default;
  }

  const filepath = path.join(process.cwd(), folder, filename);
  const deleted = deleteFileFromSystem(filepath);

  if (!deleted) {
    throw ApiError.notFound('Fichier non trouvé');
  }

  ApiResponse.success(res, null, 'File deleted successfully');
});

// ================= EXPORT DU MODULE =================
export default {
  uploadSingleImage,
  uploadAvatar,
  uploadArticleImage,
  uploadProjectImage,
  uploadTeamPhoto,
  uploadMultipleImages,
  deleteFile,
};