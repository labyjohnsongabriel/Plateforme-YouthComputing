import jwt from 'jsonwebtoken';
import config from './index.js';

/**
 * Generate an access token
 * @param {Object} payload - Data to encode in the token
 * @returns {string} - Signed JWT token
 */
export const generateAccessToken = (payload) => {
  return jwt.sign({ ...payload, type: 'access' }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
};

/**
 * Generate a refresh token
 * @param {Object} payload - Data to encode in the token
 * @returns {string} - Signed JWT token
 */
export const generateRefreshToken = (payload) => {
  return jwt.sign({ ...payload, type: 'refresh' }, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn,
  });
};

/**
 * Verify a JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object} - Decoded token payload
 * @throws {Error} - If the token is invalid or expired
 */
export const verifyAccessToken = (token) => {
  return jwt.verify(token, config.jwt.secret);
};

/**
 * Verify a refresh token
 * @param {string} token - JWT token to verify
 * @returns {Object} - Decoded token payload
 * @throws {Error} - If the token is invalid or expired
 */
export const verifyRefreshToken = (token) => {
  return jwt.verify(token, config.jwt.refreshSecret);
};
