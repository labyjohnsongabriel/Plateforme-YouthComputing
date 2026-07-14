// src/config/api.config.ts
export const API_CONFIG = {
  // URL de l'API avec fallback
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5002/api/v1',
  
  // URLs alternatives pour fallback
  fallbackURLs: [
    'http://localhost:5002/api/v1',
    'http://127.0.0.1:5002/api/v1',
    'http://192.168.1.1:5002/api/v1', // Remplacez par votre IP locale
  ],
  
  // Configuration des timeouts
  timeout: 30000,
  retryDelay: 1000,
  maxRetries: 3,
  
  // Endpoints
  endpoints: {
    health: '/health',
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
    me: '/auth/me',
  },
};

// Vérification de l'environnement
export const isDevelopment = process.env.NODE_ENV === 'development';
export const isProduction = process.env.NODE_ENV === 'production';

console.log('[API Config] Environment:', process.env.NODE_ENV);
console.log('[API Config] Base URL:', API_CONFIG.baseURL);