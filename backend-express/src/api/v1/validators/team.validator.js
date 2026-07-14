// src/api/v1/validators/team.validator.js
import { body, param, query } from 'express-validator';

export const createTeamMemberValidator = [
    body('firstName')
        .notEmpty().withMessage('Le prénom est requis')
        .trim()
        .isLength({ min: 2, max: 50 }).withMessage('Le prénom doit contenir entre 2 et 50 caractères'),
    
    body('lastName')
        .notEmpty().withMessage('Le nom est requis')
        .trim()
        .isLength({ min: 2, max: 50 }).withMessage('Le nom doit contenir entre 2 et 50 caractères'),
    
    body('email')
        .notEmpty().withMessage('L\'email est requis')
        .isEmail().withMessage('Email invalide')
        .normalizeEmail(),
    
    body('position')
        .notEmpty().withMessage('Le poste est requis')
        .trim()
        .isLength({ max: 100 }).withMessage('Le poste ne peut pas dépasser 100 caractères'),
    
    body('department')
        .notEmpty().withMessage('Le département est requis')
        .isIn(['direction', 'pedagogie', 'communication', 'technique', 'administration', 'partenariat'])
        .withMessage('Département invalide'),
    
    body('phone')
        .optional()
        .trim()
        .isLength({ max: 20 }).withMessage('Le téléphone ne peut pas dépasser 20 caractères'),
    
    body('specialty')
        .optional()
        .trim()
        .isLength({ max: 100 }).withMessage('La spécialité ne peut pas dépasser 100 caractères'),
    
    body('bio')
        .optional()
        .isLength({ max: 1000 }).withMessage('La bio ne peut pas dépasser 1000 caractères'),
    
    body('isActive')
        .optional()
        .isBoolean().withMessage('isActive doit être un booléen'),
    
    body('isFounder')
        .optional()
        .isBoolean().withMessage('isFounder doit être un booléen'),
    
    body('socialLinks.linkedin')
        .optional()
        .isURL().withMessage('LinkedIn doit être une URL valide'),
    
    body('socialLinks.github')
        .optional()
        .isURL().withMessage('GitHub doit être une URL valide'),
    
    body('socialLinks.twitter')
        .optional()
        .isURL().withMessage('Twitter doit être une URL valide'),
];

export const updateTeamMemberValidator = [
    param('id')
        .isMongoId().withMessage('ID de membre invalide'),
    
    body('firstName')
        .optional()
        .trim()
        .isLength({ min: 2, max: 50 }).withMessage('Le prénom doit contenir entre 2 et 50 caractères'),
    
    body('lastName')
        .optional()
        .trim()
        .isLength({ min: 2, max: 50 }).withMessage('Le nom doit contenir entre 2 et 50 caractères'),
    
    body('email')
        .optional()
        .isEmail().withMessage('Email invalide')
        .normalizeEmail(),
    
    body('position')
        .optional()
        .trim()
        .isLength({ max: 100 }).withMessage('Le poste ne peut pas dépasser 100 caractères'),
    
    body('department')
        .optional()
        .isIn(['direction', 'pedagogie', 'communication', 'technique', 'administration', 'partenariat'])
        .withMessage('Département invalide'),
];

export const teamMemberIdValidator = [
    param('id')
        .isMongoId().withMessage('ID de membre invalide'),
];

export const listTeamMembersValidator = [
    query('page')
        .optional()
        .isInt({ min: 1 }).withMessage('La page doit être un nombre positif'),
    
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 }).withMessage('La limite doit être entre 1 et 100'),
    
    query('search')
        .optional()
        .isString(),
    
    query('department')
        .optional()
        .isString(),
    
    query('isActive')
        .optional()
        .isBoolean().withMessage('isActive doit être un booléen'),
    
    query('isFounder')
        .optional()
        .isBoolean().withMessage('isFounder doit être un booléen'),
];