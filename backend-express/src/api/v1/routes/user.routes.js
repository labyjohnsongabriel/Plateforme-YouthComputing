// src/api/v1/routes/user.routes.js
import express from 'express';
const router = express.Router();
import * as userController from '../controllers/user.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin, requireSuperAdmin } from '../middlewares/role.middleware.js';
import { uploadAvatar, handleUploadError } from '../middlewares/upload.middleware.js';

// ─── ROUTES PUBLIQUES ──────────────────────────────────────────────────────
// Récupérer l'avatar d'un utilisateur (public)
router.get('/:id/avatar', userController.getAvatar);

// ─── ROUTES PROTÉGÉES ──────────────────────────────────────────────────────
// ✅ Upload de l'avatar de l'utilisateur connecté
router.post(
    '/avatar',
    authenticate,
    uploadAvatar,        // ✅ Middleware multer
    handleUploadError,
    userController.uploadMyAvatar
);

// ─── ROUTES ADMIN ──────────────────────────────────────────────────────────
router.get('/stats', authenticate, requireAdmin, userController.getUserStats);
router.get('/', authenticate, requireAdmin, userController.getUsers);
router.post('/', authenticate, requireAdmin, userController.createUser);

// ─── ROUTES AVEC ID (AVATAR) ──────────────────────────────────────────────
// ✅ Upload d'avatar pour un utilisateur spécifique
router.post(
    '/:id/avatar',
    authenticate,
    requireAdmin,
    uploadAvatar,        // ✅ Middleware multer
    handleUploadError,
    userController.uploadAvatar
);

// ✅ Suppression d'avatar
router.delete(
    '/:id/avatar',
    authenticate,
    requireAdmin,
    userController.deleteAvatar
);

// ─── ROUTES UTILISATEUR (ID) ──────────────────────────────────────────────
router.get('/:id', authenticate, requireAdmin, userController.getUserById);
router.get('/:id/activity', authenticate, requireAdmin, userController.getUserActivityLogs);
router.put('/:id', authenticate, requireAdmin, userController.updateUser);
router.delete('/:id', authenticate, requireSuperAdmin, userController.deleteUser);
router.post('/:id/toggle-status', authenticate, requireAdmin, userController.toggleUserStatus);
router.put('/:id/role', authenticate, requireSuperAdmin, userController.updateUserRole);
router.post('/:id/reset-password', authenticate, requireAdmin, userController.resetUserPassword);
router.post('/:id/send-verification', authenticate, requireAdmin, userController.sendVerificationEmail);

export default router;