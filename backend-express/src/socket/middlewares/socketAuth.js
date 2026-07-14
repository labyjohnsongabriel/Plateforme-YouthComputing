// src/socket/middlewares/socketAuth.js
import { verifyAccessToken } from '../../../config/jwt.js';
import { User } from '../../api/v1/models/index.js';
import logger from '../../api/v1/utils/logger.js';

/**
 * Middleware Socket.io : authentification JWT obligatoire
 */
export const requireAuth = async (socket, next) => {
  try {
    let token;

    const authHeader = socket.handshake.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }

    if (!token && socket.handshake.auth?.token) {
      token = socket.handshake.auth.token;
    }

    if (!token) {
      const err = new Error("AUTH_REQUIRED: Token d'accès manquant");
      err.data = { code: 'AUTH_REQUIRED' };
      return next(err);
    }

    const decoded = verifyAccessToken(token);

    if (decoded.type !== 'access') {
      const err = new Error('AUTH_INVALID: Type de token invalide');
      err.data = { code: 'AUTH_INVALID' };
      return next(err);
    }

    const user = await User.findById(decoded.id)
      .select('-passwordHash -refreshTokens');

    if (!user) {
      const err = new Error('AUTH_INVALID: Utilisateur introuvable');
      err.data = { code: 'AUTH_INVALID' };
      return next(err);
    }

    if (!user.isActive) {
      const err = new Error('AUTH_INACTIVE: Compte désactivé');
      err.data = { code: 'AUTH_INACTIVE' };
      return next(err);
    }

    socket.user = user;
    socket.userId = user._id.toString();

    logger.debug(`Socket auth réussie: ${user.email} [${socket.id}]`);
    next();

  } catch (err) {
    logger.warn('Erreur auth socket:', err.message);

    if (err.name === 'TokenExpiredError') {
      const error = new Error('AUTH_EXPIRED: Token expiré');
      error.data = { code: 'AUTH_EXPIRED' };
      return next(error);
    }

    if (err.name === 'JsonWebTokenError') {
      const error = new Error('AUTH_INVALID: Token invalide');
      error.data = { code: 'AUTH_INVALID' };
      return next(error);
    }

    const error = new Error("AUTH_ERROR: Erreur d'authentification");
    error.data = { code: 'AUTH_ERROR', originalError: err.message };
    next(error);
  }
};

export const requireAdminRole = (socket, next) => {
  if (!socket.user) {
    const err = new Error('AUTH_REQUIRED: Authentification requise');
    err.data = { code: 'AUTH_REQUIRED' };
    return next(err);
  }

  const adminRoles = ['admin', 'super_admin', 'editor', 'contributor'];

  if (!adminRoles.includes(socket.user.role)) {
    const err = new Error('AUTH_FORBIDDEN: Accès réservé aux administrateurs');
    err.data = {
      code: 'AUTH_FORBIDDEN',
      requiredRoles: adminRoles,
      userRole: socket.user.role
    };
    return next(err);
  }

  next();
};

export const requireSuperAdminRole = (socket, next) => {
  if (!socket.user) {
    const err = new Error('AUTH_REQUIRED: Authentification requise');
    err.data = { code: 'AUTH_REQUIRED' };
    return next(err);
  }

  if (socket.user.role !== 'super_admin') {
    const err = new Error('AUTH_FORBIDDEN: Accès réservé au super administrateur');
    err.data = {
      code: 'AUTH_FORBIDDEN',
      requiredRole: 'super_admin',
      userRole: socket.user.role
    };
    return next(err);
  }

  next();
};

export const requireRole = (allowedRoles) => {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  return (socket, next) => {
    if (!socket.user) {
      const err = new Error('AUTH_REQUIRED: Authentification requise');
      err.data = { code: 'AUTH_REQUIRED' };
      return next(err);
    }

    if (!roles.includes(socket.user.role)) {
      const err = new Error(`AUTH_FORBIDDEN: Rôle requis: ${roles.join(', ')}`);
      err.data = {
        code: 'AUTH_FORBIDDEN',
        requiredRoles: roles,
        userRole: socket.user.role
      };
      return next(err);
    }

    next();
  };
};

export const optionalAuth = async (socket, next) => {
  try {
    let token = socket.handshake.auth?.token;

    if (!token) {
      const authHeader = socket.handshake.headers.authorization;
      if (authHeader?.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      }
    }

    if (!token) {
      socket.user = null;
      socket.userId = null;
      return next();
    }

    const decoded = verifyAccessToken(token);

    if (decoded.type !== 'access') {
      socket.user = null;
      socket.userId = null;
      return next();
    }

    const user = await User.findById(decoded.id)
      .select('-passwordHash -refreshTokens');

    socket.user = user || null;
    socket.userId = user?._id?.toString() || null;

    if (user) {
      logger.debug(`Socket optional auth: ${user.email} [${socket.id}]`);
    }

    next();
  } catch (err) {
    socket.user = null;
    socket.userId = null;
    next();
  }
};

export const ADMIN_ROLES = ['admin', 'super_admin', 'editor', 'contributor'];
export const SUPER_ADMIN_ROLES = ['super_admin'];