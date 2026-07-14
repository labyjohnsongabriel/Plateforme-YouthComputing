// src/api/v1/validators/auth.validator.js
import { body, param, validationResult } from 'express-validator';
import ApiError from '../utils/apiError.js';

/**
 * Middleware de validation générique
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  const extractedErrors = errors.array().map(err => ({
    field: err.path,
    message: err.msg
  }));

  throw ApiError.validation('Erreur de validation', extractedErrors);
};

/**
 * ✅ Validation de l'inscription
 * POST /api/v1/auth/register
 */
export const register = [
  body('firstName')
    .trim()
    .notEmpty().withMessage('Le prénom est requis')
    .isLength({ min: 2, max: 50 }).withMessage('Le prénom doit contenir entre 2 et 50 caractères')
    .matches(/^[a-zA-ZÀ-ÿ\s'-]+$/).withMessage('Le prénom contient des caractères invalides'),

  body('lastName')
    .trim()
    .notEmpty().withMessage('Le nom est requis')
    .isLength({ min: 2, max: 50 }).withMessage('Le nom doit contenir entre 2 et 50 caractères')
    .matches(/^[a-zA-ZÀ-ÿ\s'-]+$/).withMessage('Le nom contient des caractères invalides'),

  body('email')
    .trim()
    .notEmpty().withMessage('L\'email est requis')
    .isEmail().withMessage('Format d\'email invalide')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Le mot de passe est requis')
    .isLength({ min: 6 }).withMessage('Le mot de passe doit contenir au moins 6 caractères')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])/).withMessage('Le mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre'),

  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9+\s-]{8,}$/).withMessage('Numéro de téléphone invalide'),

  body('city')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('La ville ne peut pas dépasser 100 caractères'),

  body('role')
    .optional()
    .isIn(['contributor', 'editor', 'admin', 'super_admin']).withMessage('Rôle invalide'),
];

/**
 * ✅ Validation de la connexion
 * POST /api/v1/auth/login
 */
export const login = [
  body('email')
    .trim()
    .notEmpty().withMessage('L\'email est requis')
    .isEmail().withMessage('Format d\'email invalide')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Le mot de passe est requis')
    .isLength({ min: 1 }).withMessage('Le mot de passe est requis'),
];

/**
 * ✅ Validation de l'oubli de mot de passe
 * POST /api/v1/auth/forgot-password
 */
export const forgotPassword = [
  body('email')
    .trim()
    .notEmpty().withMessage('L\'email est requis')
    .isEmail().withMessage('Format d\'email invalide')
    .normalizeEmail(),
];

/**
 * ✅ Validation de la réinitialisation du mot de passe
 * POST /api/v1/auth/reset-password/:token
 */
export const resetPassword = [
  param('token')
    .notEmpty().withMessage('Token requis')
    .isString().withMessage('Token invalide'),

  body('password')
    .notEmpty().withMessage('Le mot de passe est requis')
    .isLength({ min: 6 }).withMessage('Le mot de passe doit contenir au moins 6 caractères')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])/).withMessage('Le mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre'),

  body('confirmPassword')
    .notEmpty().withMessage('La confirmation du mot de passe est requise')
    .custom((value, { req }) => value === req.body.password)
    .withMessage('Les mots de passe ne correspondent pas'),
];

/**
 * ✅ Validation du changement de mot de passe
 * PATCH /api/v1/auth/change-password
 */
export const changePassword = [
  body('currentPassword')
    .notEmpty().withMessage('Le mot de passe actuel est requis'),

  body('newPassword')
    .notEmpty().withMessage('Le nouveau mot de passe est requis')
    .isLength({ min: 6 }).withMessage('Le mot de passe doit contenir au moins 6 caractères')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])/).withMessage('Le mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre')
    .custom((value, { req }) => value !== req.body.currentPassword)
    .withMessage('Le nouveau mot de passe doit être différent du mot de passe actuel'),
];

/**
 * ✅ Validation de la vérification d'email
 * GET /api/v1/auth/verify-email/:token
 */
export const verifyEmail = [
  param('token')
    .notEmpty().withMessage('Token requis')
    .isString().withMessage('Token invalide'),
];

/**
 * ✅ Validation du refresh token
 * POST /api/v1/auth/refresh
 */
export const refreshToken = [
  body('refreshToken')
    .notEmpty().withMessage('Refresh token requis')
    .isString().withMessage('Refresh token invalide'),
];

/**
 * ✅ Validation de la mise à jour du profil
 * PUT /api/v1/users/:id
 */
export const updateProfile = [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('Le prénom doit contenir entre 2 et 50 caractères')
    .matches(/^[a-zA-ZÀ-ÿ\s'-]+$/).withMessage('Le prénom contient des caractères invalides'),

  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('Le nom doit contenir entre 2 et 50 caractères')
    .matches(/^[a-zA-ZÀ-ÿ\s'-]+$/).withMessage('Le nom contient des caractères invalides'),

  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9+\s-]{8,}$/).withMessage('Numéro de téléphone invalide'),

  body('city')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('La ville ne peut pas dépasser 100 caractères'),

  body('bio')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('La bio ne peut pas dépasser 500 caractères'),

  body('website')
    .optional()
    .trim()
    .isURL().withMessage('URL invalide'),
];