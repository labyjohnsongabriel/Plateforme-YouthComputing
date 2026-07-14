// src/config/index.js
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from root
dotenv.config({
  path: path.resolve(__dirname, '../../.env'),
});

const config = {
  // Environment
  env: process.env.NODE_ENV || 'development',
  nodeEnv: process.env.NODE_ENV || 'development', // Ajout pour compatibilité

  // Server
  port: Number(process.env.PORT) || 5001,

  // API
  api: {
    prefix: process.env.API_PREFIX || '/api/v1',
  },

  // Database - CORRECTION: utiliser mongodbUri pour compatibilité
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/youthcomputing12',
  database: {
    uri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/youthcomputing12',
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret-key-change-this',
    accessExpiry: process.env.JWT_ACCESS_EXPIRY || '15m',
    refreshExpiry: process.env.JWT_REFRESH_EXPIRY || '7d',
  },

  // Bcrypt
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 12,

  // Email - CORRECTION: structure simplifiée
  email: {
    from: process.env.EMAIL_FROM || 'noreply@youthcomputing.mg',
    fromName: process.env.EMAIL_NAME || 'Youth Computing',
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true',
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
    // Pour compatibilité avec l'ancienne structure
    smtp: {
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: process.env.EMAIL_SECURE === 'true',
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  },

  // Cloudinary
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },

  // CORS
  cors: {
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(',')
      : ['http://localhost:3000', 'http://localhost:3001'],
  },

  // Frontend
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',

  // Redis
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },

  // Upload
  upload: {
    path: 'uploads',
    maxFileSize: Number(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024,
  },

  // Rate limit
  rateLimit: {
    windowMs: 15 * 60 * 1000,
    max: 100,
  },
};

// Validation critique
if (!config.jwt.secret || config.jwt.secret === 'default-secret-key-change-this') {
  console.warn('⚠️  WARNING: JWT_SECRET is using default value. Please set a secure secret in .env');
}

if (!config.email.host) {
  console.warn('⚠️  WARNING: EMAIL_HOST is not set. Email features will not work.');
}

if (!config.email.user || !config.email.pass) {
  console.warn('⚠️  WARNING: EMAIL_USER or EMAIL_PASS is not set. Email features will not work.');
}

console.log('✅ Configuration loaded successfully');
console.log(`📡 Environment: ${config.env}`);
console.log(`📡 Port: ${config.port}`);
console.log(`📡 MongoDB: ${config.mongodbUri}`);

export default config;