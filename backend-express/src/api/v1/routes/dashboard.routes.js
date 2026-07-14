// src/api/v1/routes/dashboard.routes.js
import express from 'express';
const router = express.Router();
import {
  getDashboardStats,
  getPrograms,
  getPartners,
  getStats,
  getMonthlyStats,
  getRecentActivity,
} from '../controllers/dashboard.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireAdmin } from '../middlewares/role.middleware.js';

// ─── ROUTES PUBLIQUES ──────────────────────────────────────────────────────
// Programmes/Formations
router.get('/programs', getPrograms);

// Partenaires
router.get('/partners', getPartners);

// ─── ROUTES PROTÉGÉES ──────────────────────────────────────────────────────
router.use(authenticate);

// Statistiques générales
router.get('/stats', getStats);
router.get('/dashboard-stats', getDashboardStats);

// Statistiques mensuelles
router.get('/monthly', getMonthlyStats);

// Activités récentes
router.get('/activity', getRecentActivity);

export default router;