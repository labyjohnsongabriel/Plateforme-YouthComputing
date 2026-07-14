// src/api/v1/utils/apiError.js
/**
 * Classe d'erreur personnalisée pour l'API
 * @extends Error
 */
class ApiError extends Error {
  /**
   * Crée une nouvelle instance d'ApiError
   * @param {number} statusCode - Code HTTP
   * @param {string} message - Message d'erreur
   * @param {boolean} isOperational - Si l'erreur est opérationnelle
   * @param {*} details - Détails supplémentaires
   * @param {string} code - Code d'erreur personnalisé
   */
  constructor(statusCode, message, isOperational = true, details = null, code = null) {
    super(message);
    
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.details = details;
    this.code = code;
    this.timestamp = new Date().toISOString();
    
    // Déterminer le statut basé sur le code HTTP
    this.status = statusCode >= 400 && statusCode < 500 ? 'fail' : 'error';
    
    // Capturer la stack trace
    Error.captureStackTrace(this, this.constructor);
  }

  /**
   * 400 - Bad Request
   */
  static badRequest(message = 'Requête invalide', details = null) {
    return new ApiError(400, message, true, details, 'BAD_REQUEST');
  }

  /**
   * 401 - Unauthorized
   */
  static unauthorized(message = 'Non authentifié', details = null) {
    return new ApiError(401, message, true, details, 'UNAUTHORIZED');
  }

  /**
   * 403 - Forbidden
   */
  static forbidden(message = 'Accès interdit', details = null) {
    return new ApiError(403, message, true, details, 'FORBIDDEN');
  }

  /**
   * 404 - Not Found
   */
  static notFound(message = 'Ressource non trouvée', details = null) {
    return new ApiError(404, message, true, details, 'NOT_FOUND');
  }

  /**
   * 409 - Conflict
   */
  static conflict(message = 'Conflit de ressource', details = null) {
    return new ApiError(409, message, true, details, 'CONFLICT');
  }

  /**
   * 422 - Validation Error
   */
  static validation(message = 'Erreur de validation', details = null) {
    return new ApiError(422, message, true, details, 'VALIDATION_ERROR');
  }

  /**
   * 429 - Too Many Requests
   */
  static tooManyRequests(message = 'Trop de requêtes', details = null) {
    return new ApiError(429, message, true, details, 'TOO_MANY_REQUESTS');
  }

  /**
   * 500 - Internal Server Error
   */
  static internal(message = 'Erreur interne du serveur', details = null) {
    return new ApiError(500, message, false, details, 'INTERNAL_ERROR');
  }

  /**
   * 503 - Service Unavailable
   */
  static serviceUnavailable(message = 'Service indisponible', details = null) {
    return new ApiError(503, message, false, details, 'SERVICE_UNAVAILABLE');
  }

  /**
   * Convertit l'erreur en objet JSON
   */
  toJSON() {
    return {
      status: this.status,
      statusCode: this.statusCode,
      message: this.message,
      code: this.code,
      details: this.details,
      timestamp: this.timestamp,
      ...(process.env.NODE_ENV === 'development' && { stack: this.stack })
    };
  }
}

export default ApiError;