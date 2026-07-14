// src/api/v1/routes/article.routes.js
import express from 'express';
const router = express.Router();
import * as articleController from '../controllers/article.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireEditor, requireContributor } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validation.middleware.js';
import {
  createArticleValidator,
  updateArticleValidator,
  articleIdValidator,
  listArticlesValidator,
} from '../validators/article.validator.js';

// Public routes
router.get('/', listArticlesValidator, validate, articleController.getArticles);
router.get('/featured', articleController.getFeaturedArticles);
router.get('/category/:category', articleController.getArticlesByCategory);
router.get('/slug/:slug', articleController.getArticleBySlug);
router.get('/:id', articleIdValidator, validate, articleController.getArticleById);

// Protected routes
router.use(authenticate);

router.post('/', requireContributor, createArticleValidator, validate, articleController.createArticle);
router.put('/:id', requireContributor, updateArticleValidator, validate, articleController.updateArticle);
router.delete('/:id', requireContributor, articleIdValidator, validate, articleController.deleteArticle);
router.post('/:id/publish', requireEditor, articleIdValidator, validate, articleController.publishArticle);
router.post('/:id/unpublish', requireEditor, articleIdValidator, validate, articleController.unpublishArticle);
router.post('/:id/feature', requireEditor, articleIdValidator, validate, articleController.featureArticle);
router.post('/:id/unfeature', requireEditor, articleIdValidator, validate, articleController.unfeatureArticle);

export default router;