// src/api/v1/routes/index.js
import express from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import notificationRoutes from './notification.routes.js';
import chatRoutes from './chat.routes.js';
import formationRoutes from './formation.routes.js';
import articleRoutes from './article.routes.js';
import projectRoutes from './project.routes.js';
import contactRoutes from './contact.routes.js';
import uploadRoutes from './upload.routes.js';
import teamRoutes from './team.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import registrationRoutes from './registration.routes.js';
import formationSessionRoutes from './formationSession.routes.js';
import testimonialRoutes from './testimonial.routes.js';
import recrutementRoutes from './recrutement.routes.js';
import eventRoutes from './event.routes.js';
import paymentRoutes from './payment.routes.js';
import y2cRoutes from './y2c.routes.js';
import activityRoutes from './activity.routes.js';
import partnerRoutes from './partner.routes.js';

const router = express.Router();

// ─── ROUTES AUTHENTIFICATION ──────────────────────────────────────────────
router.use('/auth', authRoutes);

// ─── ROUTES UTILISATEURS ──────────────────────────────────────────────────
router.use('/users', userRoutes);

// ─── ROUTES NOTIFICATIONS ──────────────────────────────────────────────────
router.use('/notifications', notificationRoutes);

// ─── ROUTES CHAT ──────────────────────────────────────────────────────────
router.use('/chat', chatRoutes);

// ─── ROUTES FORMATIONS ──────────────────────────────────────────────────
router.use('/formations', formationRoutes);
router.use('/sessions', formationSessionRoutes);
router.use('/registrations', registrationRoutes);
router.use('/partners', partnerRoutes);

// ─── ROUTES ARTICLES ──────────────────────────────────────────────────────
router.use('/articles', articleRoutes);
router.use('/events', eventRoutes);

// ─── ROUTES PROJETS ──────────────────────────────────────────────────────
router.use('/projects', projectRoutes);

// ─── ROUTES Y2C ──────────────────────────────────────────────────────────
router.use('/y2c', y2cRoutes);

// ─── ROUTES CONTACT ──────────────────────────────────────────────────────
router.use('/contact', contactRoutes);

// ─── ROUTES UPLOAD ──────────────────────────────────────────────────────
router.use('/upload', uploadRoutes);

// ─── ROUTES TEAM ──────────────────────────────────────────────────────────
router.use('/team', teamRoutes);
router.use('/testimonials', testimonialRoutes);

// ─── ROUTES RECRUTEMENT ──────────────────────────────────────────────────
router.use('/recrutement', recrutementRoutes);

// ─── ROUTES PAIEMENTS ──────────────────────────────────────────────────
router.use('/payments', paymentRoutes);

// ─── ROUTES DASHBOARD ──────────────────────────────────────────────────
router.use('/dashboard', dashboardRoutes);

// ─── ROUTES ACTIVITÉS ──────────────────────────────────────────────────
router.use('/activities', activityRoutes);

// ─── HEALTH CHECK ──────────────────────────────────────────────────────────

/**
 * GET /api/v1/health
 * Vérification de l'état de l'API
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV
  });
});

/**
 * GET /api/v1/info
 * Informations sur l'API
 */
router.get('/info', (req, res) => {
  res.status(200).json({
    name: 'Youth Computing API',
    version: '1.0.0',
    description: 'API for Youth Computing Platform',
    endpoints: {
      auth: '/auth',
      users: '/users',
      notifications: '/notifications',
      chat: '/chat',
      formations: '/formations',
      projects: '/projects',
      articles: '/articles',
      dashboard: '/dashboard',
      activities: '/activities'
    }
  });
});

export default router;