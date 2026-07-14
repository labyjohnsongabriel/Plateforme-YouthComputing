// src/api/v1/middlewares/role.middleware.js
import ApiError from '../utils/apiError.js';
import { ROLES } from '../models/User.model.js';

/**
 * Middleware RBAC - vérifie les rôles autorisés
 * @param  {...string} allowedRoles - Rôles autorisés
 */
export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentification requise.'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        ApiError.forbidden(
          `Accès refusé. Rôles requis: ${allowedRoles.join(', ')}. Votre rôle: ${req.user.role}`
        )
      );
    }

    next();
  };
};

/**
 * Middleware : accès administrateur et plus
 */
export const requireAdmin = requireRole(ROLES.ADMIN, ROLES.SUPER_ADMIN);

/**
 * Middleware : accès éditeur et plus
 */
export const requireEditor = requireRole(ROLES.EDITOR, ROLES.ADMIN, ROLES.SUPER_ADMIN);

/**
 * Middleware : accès contributeur et plus
 */
export const requireContributor = requireRole(
  ROLES.CONTRIBUTOR,
  ROLES.EDITOR,
  ROLES.ADMIN,
  ROLES.SUPER_ADMIN
);

/**
 * Middleware : super admin uniquement
 */
export const requireSuperAdmin = requireRole(ROLES.SUPER_ADMIN);

/**
 * Middleware : propriétaire de la ressource ou admin
 * @param {Function} getResourceOwnerId - Fonction qui retourne l'ID du propriétaire depuis req
 */
export const requireOwnerOrAdmin = (getResourceOwnerId) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentification requise.'));
    }

    const ownerId = getResourceOwnerId(req);
    const isOwner = ownerId && ownerId.toString() === req.user._id.toString();
    const isAdmin = [ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(req.user.role);

    if (!isOwner && !isAdmin) {
      return next(ApiError.forbidden("Vous n'êtes pas autorisé à accéder à cette ressource."));
    }

    next();
  };
};