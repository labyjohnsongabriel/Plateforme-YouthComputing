// src/api/v1/controllers/user.controller.js
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import ApiError from '../utils/apiError.js';
import { User } from '../models/index.js';
import paginate from '../utils/paginate.js';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper pour nettoyer les données
const cleanUserData = (data) => {
  const cleaned = { ...data };
  delete cleaned.confirmPassword;
  delete cleaned.sendWelcomeEmail;
  return cleaned;
};

// ─── ROUTES ADMIN ────────────────────────────────────────────────────────────

export const getUsers = asyncHandler(async (req, res) => {
  const query = {};
  
  if (req.query.role && req.query.role !== 'all') {
    query.role = req.query.role;
  }
  
  if (req.query.isActive !== undefined && req.query.isActive !== '') {
    query.isActive = req.query.isActive === 'true';
  }
  
  if (req.query.search) {
    query.$or = [
      { firstName: { $regex: req.query.search, $options: 'i' } },
      { lastName: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
      { username: { $regex: req.query.search, $options: 'i' } },
    ];
  }
  
  const result = await paginate(User, query, {
    page: req.query.page ? parseInt(req.query.page) : 1,
    limit: req.query.limit ? parseInt(req.query.limit) : 10,
    sort: { createdAt: -1 },
    select: '-refreshTokens -emailVerificationToken -passwordResetToken -passwordHash',
  });
  
  ApiResponse.paginated(res, result.data, result.pagination);
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('-refreshTokens -emailVerificationToken -passwordResetToken -passwordHash');
  
  if (!user) {
    throw ApiError.notFound('Utilisateur non trouvé');
  }
  
  ApiResponse.success(res, user);
});

export const createUser = asyncHandler(async (req, res) => {
  const cleanedData = cleanUserData(req.body);
  const { email, password, firstName, lastName, role } = cleanedData;
  
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw ApiError.badRequest('Cet email est déjà utilisé');
  }
  
  if (cleanedData.username) {
    const existingUsername = await User.findOne({ username: cleanedData.username });
    if (existingUsername) {
      throw ApiError.badRequest('Ce nom d\'utilisateur est déjà pris');
    }
  }
  
  const hashedPassword = await bcrypt.hash(password, 10);
  
  let username = cleanedData.username;
  if (!username) {
    username = `${firstName.toLowerCase()}.${lastName.toLowerCase()}`;
    let counter = 1;
    let uniqueUsername = username;
    while (await User.findOne({ username: uniqueUsername })) {
      uniqueUsername = `${username}${counter}`;
      counter++;
    }
    username = uniqueUsername;
  }
  
  const user = new User({
    firstName,
    lastName,
    email,
    username,
    phone: cleanedData.phone || '',
    role: role || 'contributor',
    isActive: cleanedData.isActive !== undefined ? cleanedData.isActive : true,
    isEmailVerified: cleanedData.isEmailVerified || false,
    bio: cleanedData.bio || '',
    location: cleanedData.location || '',
    website: cleanedData.website || '',
    avatar: cleanedData.avatar || null,
    passwordHash: hashedPassword,
  });
  
  await user.save();
  
  const userResponse = user.toSafeObject();
  ApiResponse.created(res, userResponse, 'Utilisateur créé avec succès');
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  
  if (!user) {
    throw ApiError.notFound('Utilisateur non trouvé');
  }
  
  const cleanedData = cleanUserData(req.body);
  
  if (cleanedData.role && req.user.role !== 'super_admin') {
    delete cleanedData.role;
  }
  
  delete cleanedData.passwordHash;
  delete cleanedData.password;
  
  if (user._id.toString() === req.userId && cleanedData.role && cleanedData.role !== 'super_admin') {
    throw ApiError.forbidden('Vous ne pouvez pas rétrograder votre propre rôle super admin');
  }
  
  Object.assign(user, cleanedData);
  await user.save();
  
  ApiResponse.success(res, user.toSafeObject(), 'Utilisateur mis à jour avec succès');
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  
  if (!user) {
    throw ApiError.notFound('Utilisateur non trouvé');
  }
  
  if (user._id.toString() === req.userId) {
    throw ApiError.badRequest('Vous ne pouvez pas supprimer votre propre compte');
  }
  
  if (user.role === 'super_admin') {
    const superAdminCount = await User.countDocuments({ role: 'super_admin' });
    if (superAdminCount <= 1) {
      throw ApiError.badRequest('Impossible de supprimer le dernier super admin');
    }
  }
  
  // ✅ CORRECTION: Supprimer l'avatar avec gestion des deux formats
  if (user.avatar) {
    try {
      let avatarPath = '';
      if (typeof user.avatar === 'string') {
        avatarPath = path.join(process.cwd(), 'uploads/avatars', path.basename(user.avatar));
      } else if (user.avatar && typeof user.avatar === 'object' && user.avatar.url) {
        avatarPath = path.join(process.cwd(), 'uploads/avatars', path.basename(user.avatar.url));
      }
      if (avatarPath && fs.existsSync(avatarPath)) {
        fs.unlinkSync(avatarPath);
        console.log('✅ Avatar supprimé:', avatarPath);
      }
    } catch (error) {
      console.error('Erreur suppression avatar:', error);
    }
  }
  
  await user.deleteOne();
  ApiResponse.success(res, null, 'Utilisateur supprimé avec succès');
});

export const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  
  if (!user) {
    throw ApiError.notFound('Utilisateur non trouvé');
  }
  
  if (user._id.toString() === req.userId) {
    throw ApiError.badRequest('Vous ne pouvez pas modifier votre propre statut');
  }
  
  user.isActive = !user.isActive;
  await user.save();
  
  ApiResponse.success(res, user.toSafeObject(), `Utilisateur ${user.isActive ? 'activé' : 'désactivé'} avec succès`);
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  
  if (!role) {
    throw ApiError.badRequest('Le rôle est requis');
  }
  
  const validRoles = ['contributor', 'editor', 'admin', 'super_admin'];
  if (!validRoles.includes(role)) {
    throw ApiError.badRequest('Rôle invalide');
  }
  
  const user = await User.findById(req.params.id);
  
  if (!user) {
    throw ApiError.notFound('Utilisateur non trouvé');
  }
  
  if (user._id.toString() === req.userId) {
    throw ApiError.badRequest('Vous ne pouvez pas modifier votre propre rôle');
  }
  
  if (role === 'super_admin' && req.user.role !== 'super_admin') {
    throw ApiError.forbidden('Seul un super admin peut attribuer le rôle super admin');
  }
  
  if (user.role === 'super_admin' && role !== 'super_admin') {
    const superAdminCount = await User.countDocuments({ role: 'super_admin' });
    if (superAdminCount <= 1) {
      throw ApiError.badRequest('Impossible de modifier le rôle du dernier super admin');
    }
  }
  
  user.role = role;
  await user.save();
  
  ApiResponse.success(res, user.toSafeObject(), 'Rôle utilisateur mis à jour avec succès');
});

export const getUserStats = asyncHandler(async (req, res) => {
  const [total, active, inactive, verified, lastWeek, byRole] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    User.countDocuments({ isActive: false }),
    User.countDocuments({ isEmailVerified: true }),
    User.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    }),
    User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]),
  ]);
  
  const stats = {
    total,
    active,
    inactive,
    banned: 0,
    verified,
    lastWeek,
    byRole,
  };
  
  ApiResponse.success(res, stats);
});

export const getUserActivityLogs = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('activityLog');
  
  if (!user) {
    throw ApiError.notFound('Utilisateur non trouvé');
  }
  
  const limit = parseInt(req.query.limit) || 50;
  const logs = user.activityLog?.slice(0, limit) || [];
  
  ApiResponse.success(res, logs);
});

export const resetUserPassword = asyncHandler(async (req, res) => {
  const { password } = req.body;
  
  if (!password || password.length < 6) {
    throw ApiError.badRequest('Le mot de passe doit contenir au moins 6 caractères');
  }
  
  const user = await User.findById(req.params.id);
  
  if (!user) {
    throw ApiError.notFound('Utilisateur non trouvé');
  }
  
  const hashedPassword = await bcrypt.hash(password, 10);
  user.passwordHash = hashedPassword;
  await user.save();
  
  ApiResponse.success(res, null, 'Mot de passe réinitialisé avec succès');
});

export const sendVerificationEmail = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  
  if (!user) {
    throw ApiError.notFound('Utilisateur non trouvé');
  }
  
  if (user.isEmailVerified) {
    throw ApiError.badRequest('Email déjà vérifié');
  }
  
  ApiResponse.success(res, null, 'Email de vérification envoyé');
});

// ─── GESTION DES AVATARS ────────────────────────────────────────────────────

/**
 * ✅ Upload de l'avatar pour l'utilisateur connecté
 * POST /api/v1/users/avatar
 */
export const uploadMyAvatar = asyncHandler(async (req, res) => {
    console.log('📸 Upload my avatar - User ID:', req.userId);
    
    if (!req.file) {
        throw ApiError.badRequest('Aucun fichier téléchargé');
    }

    const user = await User.findById(req.userId);
    if (!user) {
        if (req.file.path && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        throw ApiError.notFound('Utilisateur non trouvé');
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const avatarUrl = `${baseUrl}/uploads/avatars/${req.file.filename}`;

    // ✅ CORRECTION: Supprimer l'ancien avatar avec gestion des deux formats
    if (user.avatar) {
        try {
            let oldAvatarPath = '';
            if (typeof user.avatar === 'string') {
                oldAvatarPath = path.join(process.cwd(), 'uploads/avatars', path.basename(user.avatar));
            } else if (user.avatar && typeof user.avatar === 'object' && user.avatar.url) {
                oldAvatarPath = path.join(process.cwd(), 'uploads/avatars', path.basename(user.avatar.url));
            }
            if (oldAvatarPath && fs.existsSync(oldAvatarPath)) {
                fs.unlinkSync(oldAvatarPath);
                console.log('✅ Ancien avatar supprimé:', oldAvatarPath);
            }
        } catch (error) {
            console.error('Erreur suppression ancien avatar:', error);
        }
    }

    // ✅ CORRECTION: Mettre à jour avec un objet
    user.avatar = {
        url: avatarUrl,
        publicId: req.file.filename
    };
    await user.save();

    ApiResponse.success(res, {
        avatarUrl: avatarUrl,
        url: avatarUrl,
        user: user.toSafeObject()
    }, 'Avatar téléchargé avec succès');
});

/**
 * ✅ Upload de l'avatar pour un utilisateur spécifique (admin)
 * POST /api/v1/users/:id/avatar
 */
export const uploadAvatar = asyncHandler(async (req, res) => {
    const userId = req.params.id;
    console.log('📸 Upload avatar - User ID:', userId);
    console.log('📸 File:', req.file);
    
    if (!req.file) {
        throw ApiError.badRequest('Aucun fichier téléchargé');
    }

    // ✅ Vérifier les permissions
    const isAdmin = req.user.role === 'admin' || req.user.role === 'super_admin';
    if (req.userId !== userId && !isAdmin) {
        if (req.file.path && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        throw ApiError.forbidden('Vous n\'avez pas les permissions pour modifier cet avatar');
    }

    const user = await User.findById(userId);
    if (!user) {
        if (req.file.path && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        throw ApiError.notFound('Utilisateur non trouvé');
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const avatarUrl = `${baseUrl}/uploads/avatars/${req.file.filename}`;

    // ✅ CORRECTION: Supprimer l'ancien avatar avec gestion des deux formats
    if (user.avatar) {
        try {
            let oldAvatarPath = '';
            if (typeof user.avatar === 'string') {
                oldAvatarPath = path.join(process.cwd(), 'uploads/avatars', path.basename(user.avatar));
            } else if (user.avatar && typeof user.avatar === 'object' && user.avatar.url) {
                oldAvatarPath = path.join(process.cwd(), 'uploads/avatars', path.basename(user.avatar.url));
            }
            if (oldAvatarPath && fs.existsSync(oldAvatarPath)) {
                fs.unlinkSync(oldAvatarPath);
                console.log('✅ Ancien avatar supprimé:', oldAvatarPath);
            }
        } catch (error) {
            console.error('Erreur suppression ancien avatar:', error);
        }
    }

    // ✅ CORRECTION: Mettre à jour avec un objet
    user.avatar = {
        url: avatarUrl,
        publicId: req.file.filename
    };
    await user.save();

    ApiResponse.success(res, {
        avatarUrl: avatarUrl,
        url: avatarUrl,
        user: user.toSafeObject()
    }, 'Avatar téléchargé avec succès');
});

/**
 * ✅ Supprimer l'avatar
 * DELETE /api/v1/users/:id/avatar
 */
export const deleteAvatar = asyncHandler(async (req, res) => {
    const userId = req.params.id;
    console.log('🗑️ Delete avatar - User ID:', userId);

    const user = await User.findById(userId);
    if (!user) {
        throw ApiError.notFound('Utilisateur non trouvé');
    }

    if (user.avatar) {
        try {
            // ✅ CORRECTION: Gérer les deux formats
            let avatarPath = '';
            if (typeof user.avatar === 'string') {
                avatarPath = path.join(process.cwd(), 'uploads/avatars', path.basename(user.avatar));
            } else if (user.avatar && typeof user.avatar === 'object' && user.avatar.url) {
                avatarPath = path.join(process.cwd(), 'uploads/avatars', path.basename(user.avatar.url));
            }
            
            if (avatarPath && fs.existsSync(avatarPath)) {
                fs.unlinkSync(avatarPath);
                console.log('✅ Avatar supprimé:', avatarPath);
            }
        } catch (error) {
            console.error('Erreur suppression avatar:', error);
        }
        
        user.avatar = null;
        await user.save();
    }

    ApiResponse.success(res, null, 'Avatar supprimé avec succès');
});

/**
 * ✅ Récupérer l'avatar d'un utilisateur (public)
 * GET /api/v1/users/:id/avatar
 */
export const getAvatar = asyncHandler(async (req, res) => {
    const userId = req.params.id;
    console.log('📸 Get avatar - User ID:', userId);

    const user = await User.findById(userId);
    if (!user) {
        throw ApiError.notFound('Utilisateur non trouvé');
    }

    if (!user.avatar) {
        throw ApiError.notFound('Avatar non trouvé');
    }

    // ✅ CORRECTION: Gérer les deux formats
    let avatarUrl = '';
    if (typeof user.avatar === 'string') {
        avatarUrl = user.avatar;
    } else if (user.avatar && typeof user.avatar === 'object' && user.avatar.url) {
        avatarUrl = user.avatar.url;
    }

    if (!avatarUrl) {
        throw ApiError.notFound('Avatar non trouvé');
    }

    res.redirect(avatarUrl);
});