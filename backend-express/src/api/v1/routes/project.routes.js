// src/api/v1/routes/project.routes.js
import express from 'express';
const router = express.Router();
import * as projectController from '../controllers/project.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireEditor } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import {
  createProjectValidator,
  updateProjectValidator,
  projectIdValidator,
  listProjectsValidator,
} from '../validators/project.validator.js';

// Public routes
router.get('/', listProjectsValidator, validate, projectController.getProjects);
router.get('/featured', projectController.getFeaturedProjects);
router.get('/years', projectController.getProjectYears);
router.get('/category/:category', projectController.getProjectsByCategory);
router.get('/year/:year', projectController.getProjectsByYear);
router.get('/slug/:slug', projectController.getProjectBySlug);
router.get('/:id', projectIdValidator, validate, projectController.getProjectById);

// Protected routes
router.use(authenticate);

// ✅ Assurez-vous que createProjectValidator est bien appliqué
router.post('/', requireEditor, createProjectValidator, validate, projectController.createProject);
router.put('/:id', requireEditor, updateProjectValidator, validate, projectController.updateProject);
router.delete('/:id', requireEditor, projectIdValidator, validate, projectController.deleteProject);
router.post('/:id/publish', requireEditor, projectIdValidator, validate, projectController.publishProject);
router.post('/:id/unpublish', requireEditor, projectIdValidator, validate, projectController.unpublishProject);
router.post('/:id/feature', requireEditor, projectIdValidator, validate, projectController.featureProject);
router.post('/:id/unfeature', requireEditor, projectIdValidator, validate, projectController.unfeatureProject);

export default router;