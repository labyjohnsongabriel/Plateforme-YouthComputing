// src/api/v1/routes/upload.routes.js
import express from 'express';
const router = express.Router();

import * as uploadController from '../controllers/upload.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireEditor } from '../middlewares/role.middleware.js';

import {
  uploadSingleImage,
  uploadMultipleImages,
  uploadAvatar,
  uploadArticleImage,
  uploadProjectImage,
  uploadTeamPhoto,
} from '../middlewares/upload.middleware.js';

import { uploadLimiter } from '../middlewares/rateLimit.middleware.js';

// ================= GLOBAL MIDDLEWARE =================
// Appliquer l'authentification et les permissions à toutes les routes
router.use(authenticate);
router.use(requireEditor);
router.use(uploadLimiter);

// ================= SINGLE UPLOADS =================
/**
 * @route POST /api/v1/upload/image
 * @desc Uploader une image générique
 * @access Private (Editor+)
 */
router.post('/image', uploadSingleImage, uploadController.uploadSingleImage);

/**
 * @route POST /api/v1/upload/avatar
 * @desc Uploader un avatar utilisateur
 * @access Private (Editor+)
 */
router.post('/avatar', uploadAvatar, uploadController.uploadAvatar);

/**
 * @route POST /api/v1/upload/article
 * @desc Uploader une image d'article
 * @access Private (Editor+)
 */
router.post('/article', uploadArticleImage, uploadController.uploadArticleImage);

/**
 * @route POST /api/v1/upload/project
 * @desc Uploader une image de projet (cover ou gallery)
 * @access Private (Editor+)
 */
router.post('/project', uploadProjectImage, uploadController.uploadProjectImage);

/**
 * @route POST /api/v1/upload/team
 * @desc Uploader une photo d'équipe
 * @access Private (Editor+)
 */
router.post('/team', uploadTeamPhoto, uploadController.uploadTeamPhoto);

// ================= MULTIPLE UPLOAD =================
/**
 * @route POST /api/v1/upload/multiple
 * @desc Uploader plusieurs images
 * @access Private (Editor+)
 */
router.post('/multiple', uploadMultipleImages, uploadController.uploadMultipleImages);

// ================= DELETE =================
/**
 * @route DELETE /api/v1/upload/file
 * @desc Supprimer un fichier
 * @access Private (Editor+)
 */
router.delete('/file', uploadController.deleteFile);

export default router;