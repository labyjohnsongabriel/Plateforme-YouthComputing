// config/rateLimit.js
'use strict';

const config = require('./index');

const rateLimitConfig = {
  standard: {
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.max,
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
  },
  strict: {
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 30,
    message: 'Too many requests, please slow down.',
  },
  auth: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10,
    message: 'Too many authentication attempts, please try again later.',
  },
  upload: {
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 50,
    message: 'Upload limit reached, please try again later.',
  },
};

module.exports = rateLimitConfig;