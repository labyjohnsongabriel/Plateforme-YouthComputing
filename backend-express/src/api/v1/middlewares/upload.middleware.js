// src/api/v1/middlewares/upload.middleware.js
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration des dossiers d'upload
const UPLOAD_DIRS = {
  default: 'uploads',
  avatar: 'uploads/avatars',
  article: 'uploads/articles',
  project: 'uploads/projects',
  team: 'uploads/team',
};

// Créer les dossiers s'ils n'existent pas
Object.values(UPLOAD_DIRS).forEach(dir => {
  const fullPath = path.join(process.cwd(), dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
});

// Filtre pour les types de fichiers autorisés
const imageFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp|svg/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Seules les images sont autorisées (jpeg, jpg, png, gif, webp, svg)'));
  }
};

// Générer un nom de fichier unique
const generateFileName = (req, file, customPrefix = '') => {
  const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
  const ext = path.extname(file.originalname);
  const prefix = customPrefix || file.fieldname;
  return `${prefix}-${uniqueSuffix}${ext}`;
};

// Configuration multer pour différents types d'upload
const createMulterConfig = (destination, maxSize = 5, customPrefix = '') => {
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      const fullPath = path.join(process.cwd(), destination);
      if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
      }
      cb(null, fullPath);
    },
    filename: (req, file, cb) => {
      const userId = req.userId || req.params?.id || 'unknown';
      const prefix = customPrefix ? `${customPrefix}-${userId}` : `file-${userId}`;
      const filename = generateFileName(req, file, prefix);
      cb(null, filename);
    }
  });

  return multer({
    storage: storage,
    limits: { fileSize: maxSize * 1024 * 1024 },
    fileFilter: imageFilter
  });
};

// ================= MIDDLEWARES EXPORT =================

// ✅ Version CORRECTE - Exporter le middleware multer directement
export const uploadAvatar = createMulterConfig(UPLOAD_DIRS.avatar, 5, 'avatar').single('avatar');

export const uploadSingleImage = createMulterConfig(UPLOAD_DIRS.default, 5).single('image');
export const uploadArticleImage = createMulterConfig(UPLOAD_DIRS.article, 5, 'article').single('image');
export const uploadProjectImage = createMulterConfig(UPLOAD_DIRS.project, 10, 'project').single('image');
export const uploadTeamPhoto = createMulterConfig(UPLOAD_DIRS.team, 5, 'team').single('photo');
export const uploadMultipleImages = createMulterConfig(UPLOAD_DIRS.default, 5).array('images', 10);

// ================= MIDDLEWARE DE GESTION D'ERREURS =================

export const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        success: false,
        message: `Le fichier est trop volumineux (max 5MB)`
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Fichier inattendu'
      });
    }
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message || 'Erreur lors de l\'upload'
    });
  }
  next();
};

// ================= UTILITAIRES =================

export const deleteUploadedFile = (filepath) => {
  if (!filepath) return false;
  const fullPath = path.join(process.cwd(), filepath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
    return true;
  }
  return false;
};

export const getPublicUrl = (req, filename, type = 'default') => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const uploadPath = UPLOAD_DIRS[type] || UPLOAD_DIRS.default;
  return `${baseUrl}/${uploadPath}/${filename}`;
};