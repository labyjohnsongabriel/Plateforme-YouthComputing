// src/api/v1/middlewares/error.middleware.js
import mongoose from 'mongoose';
import ApiError from '../utils/apiError.js';
import logger from '../utils/logger.js';
import config from '../../../config/index.js';

/**
 * Convertit les erreurs Mongoose en ApiError
 */
const handleMongooseError = (err) => {
  // Erreur de validation Mongoose
  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return new ApiError('Données invalides', 422, errors);
  }

  // Erreur de duplication (unique constraint)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const value = err.keyValue[field];
    return new ApiError(
      `${field} '${value}' est déjà utilisé. Veuillez en choisir un autre.`,
      409
    );
  }

  // ID Mongoose invalide
  if (err instanceof mongoose.Error.CastError) {
    return new ApiError(`ID invalide: ${err.value}`, 400);
  }

  return null;
};

/**
 * Middleware de gestion des routes non trouvées
 */
export const notFoundHandler = (req, res, next) => {
  next(ApiError.notFound(`Route introuvable: ${req.method} ${req.originalUrl}`));
};

/**
 * Middleware global de gestion des erreurs
 */
export const globalErrorHandler = (err, req, res, next) => {
  let error = err;

  // Conversion des erreurs Mongoose
  const mongooseError = handleMongooseError(err);
  if (mongooseError) error = mongooseError;

  // Erreurs JWT
  if (err.name === 'JsonWebTokenError') {
    error = ApiError.unauthorized('Token invalide');
  }
  if (err.name === 'TokenExpiredError') {
    error = ApiError.unauthorized('Token expiré');
  }

  // Statut et message par défaut
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Erreur interne du serveur';

  // Log
  if (statusCode >= 500) {
    logger.error('Erreur serveur:', {
      message: err.message,
      stack: err.stack,
      url: req.originalUrl,
      method: req.method,
      body: req.body,
      userId: req.user?._id,
      ip: req.ip,
    });
  } else {
    logger.warn('Erreur client:', {
      statusCode,
      message,
      url: req.originalUrl,
      method: req.method,
      userId: req.user?._id,
    });
  }

  const response = {
    success: false,
    message,
    statusCode,
  };

  // Détails des erreurs de validation
  if (error.errors) {
    response.errors = error.errors;
  }

  // Stack trace en développement
  if (config.env === 'development') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};