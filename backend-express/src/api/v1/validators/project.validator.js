// src/api/v1/validators/project.validator.js
import { body, param, query } from 'express-validator';

// ================= CREATE PROJECT =================
export const createProjectValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Le titre est requis')
    .isLength({ min: 3, max: 150 })
    .withMessage('Le titre doit contenir entre 3 et 150 caractères'),

  body('description')
    .notEmpty()
    .withMessage('La description est requise')
    .isLength({ min: 10 })
    .withMessage('La description doit contenir au moins 10 caractères'),

  body('shortDescription')
    .optional()
    .isLength({ max: 300 })
    .withMessage('La description courte ne peut pas dépasser 300 caractères'),

  body('objectives')
    .optional()
    .isArray()
    .withMessage('Les objectifs doivent être un tableau'),

  body('technologies')
    .optional()
    .isArray()
    .withMessage('Les technologies doivent être un tableau'),

  body('year')
    .optional()
    .isInt({ min: 2000, max: new Date().getFullYear() + 5 })
    .withMessage(`L'année doit être comprise entre 2000 et ${new Date().getFullYear() + 5}`),

  body('category')
    .notEmpty()
    .withMessage('La catégorie est requise')
    .isIn([
      'application',
      'formation',
      'evenement',
      'communaute',
      'infrastructure',
      'recherche',
      'autre',
      'education',
      'sante',
      'agriculture',
      'tech',
      'social',
      'environnement'
    ])
    .withMessage('Catégorie invalide. Valeurs acceptées: application, formation, evenement, communaute, infrastructure, recherche, education, sante, agriculture, tech, social, environnement, autre'),

  body('status')
    .optional()
    .isIn(['planifie', 'en_cours', 'termine', 'suspendu'])
    .withMessage('Le statut doit être: planifie, en_cours, termine ou suspendu'),

  body('progress')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('La progression doit être un nombre entre 0 et 100'),

  body('isPublished')
    .optional()
    .isBoolean()
    .withMessage('isPublished doit être un booléen'),

  body('isFeatured')
    .optional()
    .isBoolean()
    .withMessage('isFeatured doit être un booléen'),

  // ✅ CORRECTION CRITIQUE : Accepter les objets teamMembers
  body('teamMembers')
    .optional()
    .customSanitizer(value => {
      // Si ce n'est pas un tableau, le convertir
      if (!Array.isArray(value)) return [];
      return value;
    })
    .custom((value) => {
      if (!value || value.length === 0) return true;
      
      for (let i = 0; i < value.length; i++) {
        const member = value[i];
        
        // Cas 1: C'est un string (ID MongoDB)
        if (typeof member === 'string') {
          if (!member.match(/^[0-9a-fA-F]{24}$/)) {
            throw new Error(`Format d'ID de membre invalide à l'index ${i}`);
          }
        }
        // Cas 2: C'est un objet avec name et role
        else if (typeof member === 'object' && member !== null) {
          if (!member.name || typeof member.name !== 'string' || member.name.trim().length === 0) {
            throw new Error(`Le membre à l'index ${i} doit avoir un nom valide`);
          }
          if (!member.role || typeof member.role !== 'string' || member.role.trim().length === 0) {
            throw new Error(`Le membre à l'index ${i} doit avoir un rôle valide`);
          }
        }
        // Cas 3: Type invalide
        else {
          throw new Error(`Format de membre invalide à l'index ${i}. Doit être un ID ou un objet avec name et role`);
        }
      }
      return true;
    }),

  body('location')
    .optional()
    .isString()
    .isLength({ max: 200 })
    .withMessage('La localisation ne peut pas dépasser 200 caractères'),

  body('image')
    .optional()
    .isURL()
    .withMessage('L\'image doit être une URL valide'),

  body('github')
    .optional()
    .isURL()
    .withMessage('GitHub doit être une URL valide'),

  body('demo')
    .optional()
    .isURL()
    .withMessage('Demo doit être une URL valide'),

  body('impact')
    .optional()
    .isString()
    .isLength({ max: 500 })
    .withMessage('L\'impact ne peut pas dépasser 500 caractères'),

  body('startDate')
    .optional()
    .isISO8601()
    .withMessage('Date de début invalide'),

  body('endDate')
    .optional()
    .isISO8601()
    .withMessage('Date de fin invalide'),

  // ✅ Ajout de la validation pour le slug
  body('slug')
    .optional()
    .isString()
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage('Le slug doit contenir uniquement des lettres minuscules, des chiffres et des tirets'),
];

// ================= UPDATE PROJECT =================
export const updateProjectValidator = [
  param('id')
    .isMongoId()
    .withMessage('ID de projet invalide'),

  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Le titre ne peut pas être vide')
    .isLength({ min: 3, max: 150 })
    .withMessage('Le titre doit contenir entre 3 et 150 caractères'),

  body('category')
    .optional()
    .isIn([
      'application',
      'formation',
      'evenement',
      'communaute',
      'infrastructure',
      'recherche',
      'autre',
      'education',
      'sante',
      'agriculture',
      'tech',
      'social',
      'environnement'
    ])
    .withMessage('Catégorie invalide'),

  body('status')
    .optional()
    .isIn(['planifie', 'en_cours', 'termine', 'suspendu'])
    .withMessage('Statut invalide'),

  body('progress')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('La progression doit être entre 0 et 100'),

  body('teamMembers')
    .optional()
    .custom((value) => {
      if (!value || value.length === 0) return true;
      
      for (let i = 0; i < value.length; i++) {
        const member = value[i];
        
        if (typeof member === 'string') {
          if (!member.match(/^[0-9a-fA-F]{24}$/)) {
            throw new Error(`Format d'ID de membre invalide à l'index ${i}`);
          }
        }
        else if (typeof member === 'object' && member !== null) {
          if (!member.name || !member.role) {
            throw new Error(`Le membre à l'index ${i} doit avoir un nom et un rôle`);
          }
        }
        else {
          throw new Error(`Format de membre invalide à l'index ${i}`);
        }
      }
      return true;
    }),
];

// ================= ID =================
export const projectIdValidator = [
  param('id')
    .isMongoId()
    .withMessage('ID de projet invalide'),
];

// ================= LIST =================
export const listProjectsValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('La page doit être un nombre positif'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('La limite doit être comprise entre 1 et 100'),

  query('category')
    .optional()
    .isString()
    .trim(),

  query('year')
    .optional()
    .isInt({ min: 2000 }),

  query('status')
    .optional()
    .isIn(['planifie', 'en_cours', 'termine', 'suspendu', 'all'])
    .withMessage('Statut invalide'),

  query('search')
    .optional()
    .isString()
    .trim(),
];

export default {
  createProjectValidator,
  updateProjectValidator,
  projectIdValidator,
  listProjectsValidator
};