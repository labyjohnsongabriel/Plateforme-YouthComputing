// src/api/v1/routes/recrutement.routes.js
import express from 'express';
const router = express.Router();
import * as recrutementController from '../controllers/recrutement.controller.js';
import * as candidatureController from '../controllers/candidature.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin, requireEditor } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import { body } from 'express-validator';
import multer from 'multer';

// Configuration simple de multer
const upload = multer({ dest: 'uploads/' });

// ================= VALIDATEURS =================
const createOffreValidator = [
    body('titre').notEmpty().withMessage('Le titre est requis').trim(),
    body('description').notEmpty().withMessage('La description est requise').trim(),
    body('type').isIn(['cdi', 'cdd', 'stage', 'alternance', 'freelance', 'volontariat']),
    body('localisation').notEmpty().withMessage('La localisation est requise'),
    body('departement').isIn(['technique', 'pedagogie', 'communication', 'administration', 'commercial', 'direction']),
    body('dateLimite').isISO8601().withMessage('Date limite invalide'),
];

const candidatureValidator = [
    body('nom').notEmpty().withMessage('Le nom est requis'),
    body('prenom').notEmpty().withMessage('Le prénom est requis'),
    body('email').isEmail().withMessage('Email invalide'),
    body('telephone').notEmpty().withMessage('Le téléphone est requis'),
];

// ================= ROUTES PUBLIQUES =================
router.get('/', recrutementController.getOffres);
router.get('/urgent', recrutementController.getUrgentOffres);
router.get('/stats', recrutementController.getStats);
router.get('/slug/:slug', recrutementController.getOffreBySlug);
router.get('/candidatures/:email', candidatureController.getMesCandidatures);
router.post('/:offreId/postuler', upload.single('cv'), candidatureValidator, validate, candidatureController.postuler);

// ================= ROUTES ADMIN =================
router.use(authenticate);

router.post('/', requireEditor, createOffreValidator, validate, recrutementController.createOffre);
router.get('/admin/offres', requireEditor, recrutementController.getAdminOffres);
router.get('/admin/offres/:id', requireEditor, recrutementController.getOffreById);
router.put('/:id', requireEditor, recrutementController.updateOffre);
router.delete('/:id', requireAdmin, recrutementController.deleteOffre);
router.patch('/:id/publish', requireEditor, recrutementController.togglePublish);
router.patch('/:id/urgent', requireEditor, recrutementController.toggleUrgent);
router.patch('/:id/featured', requireEditor, recrutementController.toggleFeatured);
router.get('/:id/candidatures', requireEditor, recrutementController.getCandidatures);
router.get('/admin/candidatures', requireEditor, candidatureController.getAllCandidatures);
router.get('/admin/candidatures/:id', requireEditor, candidatureController.getCandidatureById);
router.patch('/admin/candidatures/:id/status', requireEditor, candidatureController.updateCandidatureStatus);
router.delete('/admin/candidatures/:id', requireAdmin, candidatureController.deleteCandidature);

export default router;