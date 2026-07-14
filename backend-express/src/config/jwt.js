// src/config/jwt.js
import jwt from 'jsonwebtoken';
import config from './index.js';

/**
 * ✅ Génère un token d'accès
 */
export const generateAccessToken = (payload) => {
  // ✅ S'assurer que userId et id sont présents
  const tokenPayload = {
    userId: payload.userId || payload.id,
    id: payload.id || payload.userId,
    email: payload.email,
    role: payload.role,
    iat: Math.floor(Date.now() / 1000)
  };

  return jwt.sign(tokenPayload, config.jwt.secret, {
    expiresIn: config.jwt.accessExpiry || '15m'
  });
};

/**
 * ✅ Génère un token de rafraîchissement
 */
export const generateRefreshToken = (payload) => {
  const tokenPayload = {
    userId: payload.userId || payload.id,
    id: payload.id || payload.userId,
    email: payload.email,
    role: payload.role,
    iat: Math.floor(Date.now() / 1000)
  };

  return jwt.sign(tokenPayload, config.jwt.secret, {
    expiresIn: config.jwt.refreshExpiry || '7d'
  });
};

/**
 * ✅ Vérifie un token d'accès
 */
export const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, config.jwt.secret);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token expiré');
    }
    throw new Error('Token invalide');
  }
};

/**
 * ✅ Vérifie un token de rafraîchissement
 */
export const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, config.jwt.secret);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Refresh token expiré');
    }
    throw new Error('Refresh token invalide');
  }
};

/**
 * ✅ Décode un token sans vérification
 */
export const decodeToken = (token) => {
  try {
    return jwt.decode(token);
  } catch (error) {
    return null;
  }
};