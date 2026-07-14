// src/app.js
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import routes from './api/v1/routes/index.js';
import config from './config/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// ✅ Configuration CORS CORRECTE (sans doublons)
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:3002',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:3001',
      'http://127.0.0.1:3002',
      process.env.FRONTEND_URL,
    ].filter(Boolean);
    
    // Permettre les requêtes sans origin (Postman, tests)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.warn(`⚠️ CORS blocked: ${origin}`);
      callback(null, false);
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
    'Access-Control-Request-Method',
    'Access-Control-Request-Headers',
  ],
  exposedHeaders: ['Authorization', 'Content-Length'],
  maxAge: 86400,
};

// ✅ Appliquer CORS
app.use(cors(corsOptions));

// ✅ Middleware pour les fichiers statiques (AVANT les routes)
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const avatarsDir = path.join(uploadsDir, 'avatars');
if (!fs.existsSync(avatarsDir)) {
  fs.mkdirSync(avatarsDir, { recursive: true });
}

// ✅ Servir les fichiers statiques avec les bons headers CORS
app.use('/uploads', (req, res, next) => {
  // ✅ Ajouter les headers CORS pour les fichiers statiques
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  next();
});

// ✅ Servir les fichiers statiques
app.use('/uploads', express.static(uploadsDir, {
  setHeaders: (res, path) => {
    res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Cache-Control', 'public, max-age=31536000');
  }
}));

// ✅ Route pour les avatars par défaut (si l'image n'existe pas)
app.get('/uploads/avatars/default', (req, res) => {
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
  res.send(`
    <svg width="128" height="128" xmlns="http://www.w3.org/2000/svg">
      <rect width="128" height="128" rx="64" fill="#F13544" />
      <text x="64" y="78" font-size="56" text-anchor="middle" fill="white">👤</text>
    </svg>
  `);
});

// 📊 Logger pour les fichiers statiques
app.use('/uploads', (req, res, next) => {
  console.log(`📸 Fichier statique: ${req.url}`);
  next();
});

// Middlewares de base
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logger simple
if (config.nodeEnv === 'development') {
  app.use((req, res, next) => {
    console.log(`📡 ${req.method} ${req.url}`);
    next();
  });
}

// ✅ Route de santé
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: '🚀 Backend opérationnel',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.nodeEnv,
    port: config.port || 5002,
    uploads: {
      path: uploadsDir,
      avatars: avatarsDir
    }
  });
});

// ✅ Route ping
app.get('/ping', (req, res) => {
  res.status(200).send('pong');
});

// ✅ Route racine
app.get('/', (req, res) => {
  res.json({
    name: 'API Backend',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/health',
      ping: '/ping',
      api: '/api/v1',
      uploads: '/uploads'
    },
  });
});

// Route de test CORS
app.get('/cors-test', (req, res) => {
  res.json({
    message: '✅ CORS is working!',
    origin: req.headers.origin,
    method: req.method,
  });
});

// Routes API
app.use('/api/v1', routes);

// Gestion des erreurs 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `❌ Route ${req.method} ${req.url} not found`,
  });
});

// ✅ Gestionnaire d'erreurs global
app.use((err, req, res, next) => {
  console.error('❌ Error:', err);
  
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({
      success: false,
      message: 'CORS error: Origin not allowed',
    });
  }
  
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(config.nodeEnv === 'development' && { stack: err.stack }),
  });
});

export default app;