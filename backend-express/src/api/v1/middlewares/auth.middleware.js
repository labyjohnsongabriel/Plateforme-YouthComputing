// src/api/v1/middlewares/auth.middleware.js
import { verifyAccessToken, verifyRefreshToken } from '../../../config/jwt.js';
import { User } from '../models/index.js';
import ApiError from '../utils/apiError.js';
import logger from '../utils/logger.js';

/**
 * Options de configuration pour l'authentification
 */
const AUTH_OPTIONS = {
  // Champs à exclure de la réponse
  EXCLUDED_FIELDS: '-passwordHash -__v -refreshTokens -loginAttempts -lockUntil -emailVerificationToken -passwordResetToken',
  // Durée de validité du cache utilisateur (ms)
  USER_CACHE_TTL: 5 * 60 * 1000, // 5 minutes
};

// Cache simple pour les utilisateurs authentifiés
const userCache = new Map();

/**
 * Récupère un token depuis différentes sources
 * @param {Object} req - Requête Express
 * @returns {string|null} Token ou null
 */
const extractToken = (req) => {
  // 1. Header Authorization (Bearer)
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  // 2. Cookie
  if (req.cookies && req.cookies.accessToken) {
    return req.cookies.accessToken;
  }

  // 3. Query param (pour WebSocket)
  if (req.query && req.query.token) {
    return req.query.token;
  }

  // 4. Body (pour certaines requêtes)
  if (req.body && req.body.token) {
    return req.body.token;
  }

  // 5. Header X-API-Key
  if (req.headers['x-api-key']) {
    return req.headers['x-api-key'];
  }

  return null;
};

/**
 * Récupère l'utilisateur depuis la base de données avec cache
 * @param {string} userId - ID de l'utilisateur
 * @returns {Promise<Object|null>} Utilisateur ou null
 */
const getUserFromCacheOrDB = async (userId) => {
  // Vérifier le cache
  const cached = userCache.get(userId);
  if (cached && Date.now() - cached.timestamp < AUTH_OPTIONS.USER_CACHE_TTL) {
    return cached.user;
  }

  // Récupérer depuis la base de données
  const user = await User.findById(userId)
    .select(AUTH_OPTIONS.EXCLUDED_FIELDS)
    .lean();

  if (user) {
    // Mettre en cache
    userCache.set(userId, {
      user,
      timestamp: Date.now()
    });
  }

  return user;
};

/**
 * Middleware d'authentification principal
 * Supporte plusieurs sources de token et gère le cache utilisateur
 */
export const authenticate = async (req, res, next) => {
  try {
    // Extraire le token
    const token = extractToken(req);
    
    if (!token) {
      // Les routes publiques continuent sans authentification
      req.user = null;
      req.isAuthenticated = false;
      return next();
    }

    // Vérifier et décoder le token
    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        // Tenter de rafraîchir avec le refresh token
        const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
        if (refreshToken) {
          try {
            const refreshDecoded = verifyRefreshToken(refreshToken);
            // Générer un nouveau token
            const { generateAccessToken } = await import('../../../config/jwt.js');
            const newToken = generateAccessToken({ id: refreshDecoded.id, role: refreshDecoded.role });
            
            // Mettre à jour le cookie
            res.cookie('accessToken', newToken, {
              httpOnly: true,
              secure: process.env.NODE_ENV === 'production',
              sameSite: 'lax',
              maxAge: 15 * 60 * 1000 // 15 minutes
            });
            
            req.token = newToken;
            decoded = refreshDecoded;
          } catch (refreshError) {
            throw ApiError.unauthorized('Session expirée, veuillez vous reconnecter');
          }
        } else {
          throw ApiError.unauthorized('Token expiré');
        }
      } else {
        throw ApiError.unauthorized('Token invalide');
      }
    }

    // Récupérer l'utilisateur (avec cache)
    const user = await getUserFromCacheOrDB(decoded.id);

    if (!user) {
      throw ApiError.unauthorized('Utilisateur non trouvé');
    }

    // Vérifier le statut de l'utilisateur
    if (!user.isActive || user.status === 'blocked') {
      throw ApiError.unauthorized('Compte désactivé ou bloqué');
    }

    // Attacher les informations à la requête
    req.user = user;
    req.userId = user._id;
    req.token = token;
    req.isAuthenticated = true;

    // Mettre à jour la dernière activité en arrière-plan (non bloquant)
    User.findByIdAndUpdate(user._id, {
      lastActivity: new Date(),
      lastIp: req.ip || req.connection?.remoteAddress,
      lastUserAgent: req.headers['user-agent']
    }).catch(err => logger.warn('Erreur mise à jour activité:', err));

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware pour les routes protégées (authentification obligatoire)
 */
export const protect = async (req, res, next) => {
  try {
    // Vérifier si l'utilisateur est déjà authentifié
    if (req.isAuthenticated && req.user) {
      return next();
    }

    // Sinon, exécuter l'authentification
    await authenticate(req, res, (err) => {
      if (err) {
        return next(err);
      }
      
      if (!req.isAuthenticated) {
        return next(ApiError.unauthorized('Authentification requise'));
      }
      
      next();
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware pour les routes publiques (authentification optionnelle)
 */
export const optionalAuth = async (req, res, next) => {
  try {
    await authenticate(req, res, next);
  } catch (error) {
    // En cas d'erreur, continuer sans authentification
    req.user = null;
    req.isAuthenticated = false;
    next();
  }
};

/**
 * Middleware de vérification des rôles
 * @param {...string} roles - Rôles autorisés
 */
export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.isAuthenticated || !req.user) {
      return next(ApiError.unauthorized('Authentification requise'));
    }

    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden('Accès non autorisé - Rôle insuffisant'));
    }

    next();
  };
};

/**
 * Middleware de vérification des permissions (basé sur les actions)
 * @param {string} action - Action à vérifier
 * @param {string} resource - Ressource concernée
 */
export const requirePermission = (action, resource) => {
  return async (req, res, next) => {
    try {
      if (!req.isAuthenticated || !req.user) {
        return next(ApiError.unauthorized('Authentification requise'));
      }

      // Vérifier les permissions (à implémenter selon votre logique)
      const hasPermission = await checkUserPermission(req.user, action, resource);
      
      if (!hasPermission) {
        return next(ApiError.forbidden(`Permission '${action}' sur '${resource}' refusée`));
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Vérifie si un utilisateur a une permission
 * @param {Object} user - Utilisateur
 * @param {string} action - Action
 * @param {string} resource - Ressource
 * @returns {Promise<boolean>}
 */
const checkUserPermission = async (user, action, resource) => {
  // Implémentez votre logique de permissions ici
  // Exemple basique basé sur les rôles
  const permissions = {
    admin: ['*:*'],
    editor: ['read:*', 'write:articles', 'write:formations'],
    contributor: ['read:*'],
    visitor: ['read:public']
  };

  const userPermissions = permissions[user.role] || [];
  
  return userPermissions.some(perm => {
    if (perm === '*:*') return true;
    const [permAction, permResource] = perm.split(':');
    return (permAction === action || permAction === '*') && 
           (permResource === resource || permResource === '*');
  });
};

/**
 * Middleware de limitation de taux d'authentification
 */
export const loginRateLimiter = (maxAttempts = 5, windowMs = 15 * 60 * 1000) => {
  const attempts = new Map();

  return (req, res, next) => {
    const key = req.ip || req.connection?.remoteAddress;
    const now = Date.now();
    
    // Nettoyer les entrées expirées
    for (const [k, data] of attempts) {
      if (now - data.timestamp > windowMs) {
        attempts.delete(k);
      }
    }

    const attempt = attempts.get(key) || { count: 0, timestamp: now };
    
    if (attempt.count >= maxAttempts) {
      return next(ApiError.tooManyRequests('Trop de tentatives de connexion, veuillez réessayer plus tard'));
    }

    attempt.count++;
    attempt.timestamp = now;
    attempts.set(key, attempt);

    next();
  };
};

// Nettoyage périodique du cache utilisateur
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of userCache) {
    if (now - value.timestamp > AUTH_OPTIONS.USER_CACHE_TTL) {
      userCache.delete(key);
    }
  }
}, 5 * 60 * 1000); // Nettoyage toutes les 5 minutes

// Export des fonctions utilitaires pour les tests
export const _test = {
  extractToken,
  userCache,
  AUTH_OPTIONS
};