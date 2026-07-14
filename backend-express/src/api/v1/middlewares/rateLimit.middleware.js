import rateLimit from 'express-rate-limit';
import config from '../../../config/index.js';

/**
 * Limite générale
 */
export const globalLimiter = rateLimit({
  windowMs: config.rateLimit?.windowMs || 15 * 60 * 1000,
  max: config.rateLimit?.max || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Trop de requêtes, réessayez plus tard.',
  },
});


/**
 * Auth limiter
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Trop de tentatives d'authentification.",
  },
});

/**
 * Contact limiter
 */
export const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Trop de messages envoyés, réessayez dans 1 heure.',
  },
});

/**
 * Registration limiter
 */
export const registrationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Trop d'inscriptions, réessayez plus tard.",
  },
});

/**
 * Strict limiter
 */
export const strictLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Trop de requêtes, ralentissez.',
  },
});

/**
 * ✅ UPLOAD LIMITER (MANQUAIT ICI)
 */
export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Trop d’uploads, réessayez plus tard.',
  },
});