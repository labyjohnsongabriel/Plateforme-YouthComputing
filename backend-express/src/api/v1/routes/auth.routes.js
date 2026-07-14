// src/api/v1/routes/auth.routes.js
import express from 'express';
const router = express.Router();
import authController from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authLimiter } from '../middlewares/rateLimit.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import * as authValidator from '../validators/auth.validator.js';

// ============================================
// 🔍 ROUTES DE DEBUG (À SUPPRIMER PLUS TARD)
// ============================================

// Vérifier que le routeur est actif
router.use((req, res, next) => {
  console.log('🔍 [AUTH ROUTER]', req.method, req.url);
  console.log('📦 Body:', req.body);
  next();
});

// Route de test simple
router.post('/test', (req, res) => {
  console.log('✅ ROUTE /test ATTEINTE');
  res.json({ 
    success: true, 
    message: 'Auth router works!',
    received: req.body 
  });
});

// Route de test login simplifié
router.post('/test-login', (req, res) => {
  console.log('✅ ROUTE /test-login ATTEINTE');
  const { email, password } = req.body;
  res.json({
    success: true,
    message: 'Test login successful',
    data: { email, password: password ? '***' : 'missing' }
  });
});

// ============================================
// 🚀 ROUTES PRINCIPALES
// ============================================

/**
 * @route   POST /api/v1/auth/register
 * @desc    Inscription d'un nouvel utilisateur
 * @access  Public
 */
router.post(
  '/register',
  authLimiter,
  authValidator.register,
  validate,
  authController.register
);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Connexion - VERSION SIMPLIFIÉE
 * @access  Public
 */
// ✅ VERSION QUI MARCHE - SANS MIDDLEWARE
router.post('/login', authController.login);

// Version avec rate limit (si besoin)
router.post(
  '/login-with-limit',
  authLimiter,
  authController.login
);

// Version avec validation complète (si besoin)
router.post(
  '/login-validated',
  authLimiter,
  authValidator.login,
  validate,
  authController.login
);

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Déconnexion
 * @access  Privé
 */
router.post('/logout', authenticate, authController.logout);

/**
 * @route   POST /api/v1/auth/refresh
 * @desc    Rafraîchir le token d'accès
 * @access  Public (avec refresh token)
 */
router.post('/refresh', authController.refresh);

/**
 * @route   GET /api/v1/auth/me
 * @desc    Obtenir le profil de l'utilisateur connecté
 * @access  Privé
 */
router.get('/me', authenticate, authController.getMe);

/**
 * @route   POST /api/v1/auth/forgot-password
 * @desc    Demande de réinitialisation de mot de passe
 * @access  Public
 */
router.post(
  '/forgot-password',
  authLimiter,
  authValidator.forgotPassword,
  validate,
  authController.forgotPassword
);

/**
 * @route   POST /api/v1/auth/reset-password/:token
 * @desc    Réinitialisation du mot de passe
 * @access  Public (avec token)
 */
router.post(
  '/reset-password/:token',
  authLimiter,
  authValidator.resetPassword,
  validate,
  authController.resetPassword
);

/**
 * @route   GET /api/v1/auth/verify-email/:token
 * @desc    Vérification de l'adresse email
 * @access  Public (avec token)
 */
router.get('/verify-email/:token', authController.verifyEmail);

/**
 * @route   PATCH /api/v1/auth/change-password
 * @desc    Changer le mot de passe (utilisateur connecté)
 * @access  Privé
 */
router.patch(
  '/change-password',
  authenticate,
  authValidator.changePassword,
  validate,
  authController.changePassword
);

export default router;