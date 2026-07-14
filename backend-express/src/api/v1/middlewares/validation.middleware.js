// src/api/v1/middlewares/validation.middleware.js
import { validationResult } from 'express-validator';

/**
 * Classe d'erreur API
 */
class ApiError extends Error {
  constructor(statusCode, message, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  static validation(message, errors) {
    return new ApiError(400, message, errors);
  }

  static badRequest(message) {
    return new ApiError(400, message);
  }

  static unauthorized(message) {
    return new ApiError(401, message);
  }

  static forbidden(message) {
    return new ApiError(403, message);
  }

  static notFound(message) {
    return new ApiError(404, message);
  }

  static conflict(message) {
    return new ApiError(409, message);
  }

  static internal(message) {
    return new ApiError(500, message);
  }
}

/**
 * Middleware de validation pour les requêtes
 * Cette fonction retourne un middleware Express
 */
export const validate = (validations) => {
  return async (req, res, next) => {
    // Exécuter toutes les validations
    if (validations && Array.isArray(validations)) {
      await Promise.all(validations.map(validation => validation.run(req)));
    }

    const errors = validationResult(req);
    
    if (errors.isEmpty()) {
      return next();
    }

    // Extraire les erreurs formatées
    const extractedErrors = errors.array().map(err => ({
      field: err.path || err.param || err.location,
      message: err.msg,
      value: err.value || null
    }));

    // Log des erreurs de validation
    console.error('Validation errors:', {
      path: req.path,
      method: req.method,
      errors: extractedErrors,
      body: req.body
    });

    // Retourner l'erreur directement
    return res.status(400).json({
      success: false,
      message: 'Erreur de validation',
      errors: extractedErrors
    });
  };
};

/**
 * Middleware de validation avec schéma (compatible avec Joi)
 */
export const validateSchema = (schema) => {
  return (req, res, next) => {
    if (!schema || typeof schema.validate !== 'function') {
      return next();
    }

    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context?.value || null
      }));

      return res.status(400).json({
        success: false,
        message: 'Erreur de validation du schéma',
        errors
      });
    }

    req.body = value;
    next();
  };
};

/**
 * Middleware de validation des paramètres d'URL
 */
export const validateParams = (validators) => {
  return async (req, res, next) => {
    if (!validators || typeof validators !== 'object') {
      return next();
    }

    try {
      const errors = [];
      
      for (const [param, validator] of Object.entries(validators)) {
        if (typeof validator === 'function') {
          try {
            await validator.run(req);
          } catch (error) {
            errors.push({
              field: param,
              message: error.message || 'Validation failed'
            });
          }
        }
      }

      const result = validationResult(req);
      if (!result.isEmpty()) {
        const extractedErrors = result.array().map(err => ({
          field: err.path || err.param,
          message: err.msg
        }));
        
        return res.status(400).json({
          success: false,
          message: 'Erreur de validation des paramètres',
          errors: extractedErrors
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de la validation des paramètres'
      });
    }
  };
};

/**
 * Middleware de validation directe (ne retourne pas de middleware)
 * À utiliser comme fonction intermédiaire
 */
export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const extractedErrors = errors.array().map(err => ({
      field: err.path || err.param,
      message: err.msg
    }));

    return res.status(400).json({
      success: false,
      message: 'Données invalides',
      errors: extractedErrors
    });
  }

  next();
};

// ─── VALIDATEURS UTILES ────────────────────────────────────────────────────

/**
 * Validateur d'email
 */
export const isEmail = (value) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value);
};

/**
 * Validateur d'URL
 */
export const isURL = (value) => {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
};

/**
 * Validateur de téléphone
 */
export const isPhone = (value) => {
  const phoneRegex = /^\+?[0-9\s\-]{8,}$/;
  return phoneRegex.test(value);
};

/**
 * Validateur de texte non vide
 */
export const notEmpty = (value) => {
  return value && value.trim().length > 0;
};

/**
 * Validateur de longueur
 */
export const minLength = (min) => (value) => {
  return value && value.length >= min;
};

export const maxLength = (max) => (value) => {
  return !value || value.length <= max;
};

/**
 * Validateur de nombre
 */
export const isNumber = (value) => {
  return !isNaN(parseFloat(value)) && isFinite(value);
};

export const minValue = (min) => (value) => {
  return value >= min;
};

export const maxValue = (max) => (value) => {
  return value <= max;
};

/**
 * Validateur de date
 */
export const isDate = (value) => {
  return !isNaN(Date.parse(value));
};

/**
 * Validateur de booléen
 */
export const isBoolean = (value) => {
  return typeof value === 'boolean' || value === 'true' || value === 'false';
};

/**
 * Validateur d'énumération
 */
export const isIn = (allowedValues) => (value) => {
  return allowedValues.includes(value);
};

// ─── EXPORT PAR DÉFAUT ─────────────────────────────────────────────────────

export default {
  validate,
  validateSchema,
  validateParams,
  validateRequest,
  isEmail,
  isURL,
  isPhone,
  notEmpty,
  minLength,
  maxLength,
  isNumber,
  minValue,
  maxValue,
  isDate,
  isBoolean,
  isIn,
  ApiError
};