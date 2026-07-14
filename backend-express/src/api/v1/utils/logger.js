// src/api/v1/utils/logger.js
import winston from 'winston';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Créer les dossiers de logs s'ils n'existent pas
const logDir = path.join(__dirname, '../../../logs');
const errorLogDir = path.join(logDir, 'error');
const requestLogDir = path.join(logDir, 'request');

if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}
if (!fs.existsSync(errorLogDir)) {
  fs.mkdirSync(errorLogDir, { recursive: true });
}
if (!fs.existsSync(requestLogDir)) {
  fs.mkdirSync(requestLogDir, { recursive: true });
}

const nodeEnv = process.env.NODE_ENV || 'development';

// Format personnalisé pour les logs
const customFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

// Format pour la console en développement
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let log = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(meta).length > 0 && meta.stack !== undefined) {
      log += `\n${meta.stack}`;
    } else if (Object.keys(meta).length > 0) {
      log += ` ${JSON.stringify(meta)}`;
    }
    return log;
  })
);

// Configuration des transports
const transports = [
  // Tous les logs
  new winston.transports.File({
    filename: path.join(logDir, 'combined.log'),
    maxsize: 5242880, // 5MB
    maxFiles: 5,
    format: customFormat,
  }),
  // Logs d'erreur uniquement
  new winston.transports.File({
    filename: path.join(errorLogDir, 'error.log'),
    level: 'error',
    maxsize: 5242880,
    maxFiles: 5,
    format: customFormat,
  }),
];

// Ajouter la console en développement
if (nodeEnv !== 'production') {
  transports.push(
    new winston.transports.Console({
      format: consoleFormat,
      level: 'debug',
    })
  );
}

// Créer le logger
const logger = winston.createLogger({
  level: nodeEnv === 'production' ? 'info' : 'debug',
  format: customFormat,
  transports,
  exitOnError: false,
});

// Créer un stream pour Morgan
export const morganStream = {
  write: (message) => {
    logger.info(message.trim());
  },
};

// Fonction pour logger les requêtes HTTP
export const logRequest = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info({
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip || req.connection?.remoteAddress,
      userAgent: req.get('user-agent'),
    });
  });
  
  next();
};

// Fonction pour logger les erreurs
export const logError = (error, req, res, next) => {
  logger.error({
    error: error.message,
    stack: error.stack,
    url: req?.originalUrl,
    method: req?.method,
    userId: req?.userId,
    ip: req?.ip,
  });
  next(error);
};

// Exporter le logger par défaut
export default logger;