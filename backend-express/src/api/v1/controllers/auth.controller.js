import authService from '../services/auth.service.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/apiError.js';
import ApiResponse from '../utils/apiResponse.js';
import config from '../../../config/index.js';
import logger from '../utils/logger.js';
import { User } from '../models/index.js';
import jwt from 'jsonwebtoken';

class AuthController {
  /**
   * POST /api/v1/auth/register
   */
  register = asyncHandler(async (req, res) => {
    const { firstName, lastName, email, password, role, phone, city } = req.body;

    if (!firstName || !lastName || !email || !password) {
      throw ApiError.badRequest('Tous les champs requis doivent être remplis');
    }

    const user = await authService.register({ 
      firstName, 
      lastName, 
      email, 
      password, 
      role: role || 'contributor',
      phone,
      city 
    });

    logger.info(`Nouvel utilisateur inscrit: ${email}`);

    ApiResponse.created(res, {
      user: user.toSafeObject ? user.toSafeObject() : user
    }, 'Compte créé avec succès.');
  });

  /**
   * POST /api/v1/auth/login
   * VERSION CORRIGÉE ET FONCTIONNELLE
   */
  login = async (req, res) => {
    console.log('🔐 LOGIN CONTROLLER ATTEINT !');
    console.log('📧 Email:', req.body?.email);
    
    try {
      const { email, password } = req.body;
      
      // 1. Validation simple
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email et mot de passe requis'
        });
      }

      // 2. Recherche utilisateur avec passwordHash
      console.log('🔍 Recherche utilisateur:', email.toLowerCase());
      const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
      
      if (!user) {
        console.log('❌ Utilisateur non trouvé');
        return res.status(401).json({
          success: false,
          message: 'Email ou mot de passe incorrect'
        });
      }

      console.log('✅ Utilisateur trouvé:', user.email);
      console.log('🔑 passwordHash existe?', !!user.passwordHash);

      // 3. Vérification du passwordHash
      if (!user.passwordHash) {
        console.error('❌ passwordHash manquant pour:', user.email);
        return res.status(401).json({
          success: false,
          message: 'Compte corrompu, veuillez contacter l\'administrateur'
        });
      }

      // 4. Vérification mot de passe
      let isPasswordValid = false;
      try {
        isPasswordValid = await user.comparePassword(password);
        console.log('🔑 Mot de passe valide?', isPasswordValid);
      } catch (compareError) {
        console.error('❌ Erreur comparaison:', compareError);
        return res.status(500).json({
          success: false,
          message: 'Erreur lors de la vérification du mot de passe'
        });
      }
      
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Email ou mot de passe incorrect'
        });
      }

      // 5. Vérification compte actif
      if (!user.isActive || user.status === 'blocked') {
        return res.status(401).json({
          success: false,
          message: 'Compte désactivé ou bloqué'
        });
      }

      // 6. Génération tokens
      const JWT_SECRET = config.jwt?.secret || 'your-secret-key';
      
      const accessToken = jwt.sign(
        {
          userId: user._id.toString(),
          id: user._id.toString(),
          email: user.email,
          role: user.role,
        },
        JWT_SECRET,
        { expiresIn: '15m' }
      );

      const refreshToken = jwt.sign(
        {
          userId: user._id.toString(),
          id: user._id.toString(),
        },
        JWT_SECRET + '-refresh',
        { expiresIn: '7d' }
      );

      // 7. Mise à jour statut (non bloquant)
      try {
        user.lastLogin = new Date();
        user.onlineStatus = 'online';
        await user.save({ validateBeforeSave: false });
      } catch (saveError) {
        console.warn('⚠️ Erreur mise à jour statut:', saveError.message);
      }

      // 8. Réponse
      console.log('✅ Connexion réussie pour:', user.email);
      
      return res.json({
        success: true,
        message: 'Connexion réussie',
        accessToken,
        refreshToken,
        user: {
          _id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          fullName: `${user.firstName} ${user.lastName}`,
          email: user.email,
          role: user.role,
          phone: user.phone || '',
          city: user.city || '',
          isActive: user.isActive,
          isEmailVerified: user.isEmailVerified,
          onlineStatus: user.onlineStatus || 'online',
          avatar: user.avatar || '',
          username: user.username || '',
        }
      });

    } catch (error) {
      console.error('❌ Login error:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur interne du serveur',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  };

  /**
   * POST /api/v1/auth/logout
   */
  logout = asyncHandler(async (req, res) => {
    try {
      const refreshToken = req.cookies?.refresh_token || req.body?.refreshToken;
      
      if (req.user && req.user._id && refreshToken) {
        await authService.logout(req.user._id, refreshToken);
        
        if (req.user) {
          await User.findByIdAndUpdate(req.user._id, {
            onlineStatus: 'offline',
            lastSeen: new Date()
          });
        }
      }
      
      res.clearCookie('refresh_token', this._cookieOptions());
      
      logger.info(`Déconnexion réussie: ${req.user?.email || 'unknown'}`);
      
      res.json({
        success: true,
        message: 'Déconnexion réussie.'
      });
    } catch (error) {
      logger.error('Logout controller error:', error);
      res.clearCookie('refresh_token', this._cookieOptions());
      res.json({
        success: true,
        message: 'Déconnexion réussie.'
      });
    }
  });

  /**
   * POST /api/v1/auth/refresh
   */
  refresh = asyncHandler(async (req, res) => {
    const refreshToken = req.cookies?.refresh_token || req.body?.refreshToken;

    if (!refreshToken) {
      throw ApiError.unauthorized('Refresh token requis');
    }

    const result = await authService.refreshTokens(refreshToken);

    if (!result) {
      throw ApiError.unauthorized('Refresh token invalide ou expiré');
    }

    this._setRefreshTokenCookie(res, result.refreshToken);

    res.json({
      success: true,
      message: 'Token rafraîchi avec succès.',
      data: {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        user: result.user
      }
    });
  });

  /**
   * GET /api/v1/auth/me
   */
  getMe = asyncHandler(async (req, res) => {
    if (!req.user) {
      throw ApiError.unauthorized('Non authentifié');
    }

    res.json({
      success: true,
      data: { 
        user: req.user.toSafeObject ? req.user.toSafeObject() : req.user 
      }
    });
  });

  /**
   * POST /api/v1/auth/forgot-password
   */
  forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;

    if (!email) {
      throw ApiError.badRequest('Email requis');
    }

    const result = await authService.forgotPassword(email);

    res.json({
      success: true,
      message: result.message
    });
  });

  /**
   * POST /api/v1/auth/reset-password/:token
   */
  resetPassword = asyncHandler(async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;

    if (!password || password.length < 6) {
      throw ApiError.badRequest('Le mot de passe doit contenir au moins 6 caractères');
    }

    const result = await authService.resetPassword(token, password);

    res.json({
      success: true,
      message: result.message
    });
  });

  /**
   * GET /api/v1/auth/verify-email/:token
   */
  verifyEmail = asyncHandler(async (req, res) => {
    const { token } = req.params;

    if (!token) {
      throw ApiError.badRequest('Token de vérification requis');
    }

    const result = await authService.verifyEmail(token);

    res.json({
      success: true,
      message: result.message
    });
  });

  /**
   * PATCH /api/v1/auth/change-password
   */
  changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      throw ApiError.badRequest('Mot de passe actuel et nouveau mot de passe requis');
    }

    if (newPassword.length < 6) {
      throw ApiError.badRequest('Le nouveau mot de passe doit contenir au moins 6 caractères');
    }

    const result = await authService.changePassword(req.user._id, currentPassword, newPassword);

    res.clearCookie('refresh_token', this._cookieOptions());

    res.json({
      success: true,
      message: result.message
    });
  });

  /**
   * GET /api/v1/auth/verify
   */
  verifyToken = asyncHandler(async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1] || req.query.token;

    if (!token) {
      throw ApiError.unauthorized('Token requis');
    }

    try {
      const decoded = jwt.verify(token, config.jwt.secret);
      const user = await User.findById(decoded.userId || decoded.id)
        .select('-passwordHash -__v -refreshTokens -loginAttempts -lockUntil');

      if (!user) {
        throw ApiError.unauthorized('Utilisateur non trouvé');
      }

      if (!user.isActive || user.status === 'blocked') {
        throw ApiError.unauthorized('Compte inactif ou bloqué');
      }

      ApiResponse.success(res, {
        user: user.toSafeObject ? user.toSafeObject() : user,
        valid: true
      }, 'Token valide');
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw ApiError.unauthorized('Token expiré');
      }
      throw ApiError.unauthorized('Token invalide');
    }
  });

  /**
   * Route de test
   */
  testFast = async (req, res) => {
    console.log('🚀 TEST FAST');
    console.log('📦 Body reçu:', req.body);
    
    try {
      return res.status(200).json({
        success: true,
        message: '✅ Route de test fonctionnelle !',
        timestamp: new Date().toISOString(),
        received: {
          body: req.body,
          method: req.method,
          url: req.url,
        }
      });
    } catch (error) {
      console.error('❌ Erreur testFast:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur lors du test',
        error: error.message
      });
    }
  };

  /**
   * Définir le cookie de refresh token
   */
  _setRefreshTokenCookie(res, token) {
    if (!token) return;
    
    res.cookie('refresh_token', token, {
      ...this._cookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }

  /**
   * Options du cookie
   */
  _cookieOptions() {
    return {
      httpOnly: true,
      secure: config.env === 'production',
      sameSite: config.env === 'production' ? 'strict' : 'lax',
      path: '/',
    };
  }
}

export default new AuthController();