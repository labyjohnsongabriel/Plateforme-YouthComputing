// src/api/v1/services/auth.service.js
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import ApiError from '../utils/apiError.js';
import logger from '../utils/logger.js';
import config from '../../../config/index.js';

// Valeurs de secours en cas de configuration manquante
const JWT_SECRET = config.jwt?.secret || '$2b$10$HvAtVy8e.nR/JtBCHH4mNO6oDcvE3/7TvZ6LKr94f54ubLe2ySgki';
const JWT_REFRESH_SECRET = config.jwt?.refreshSecret || '$2b$10$HvAtVy8e.nR/JtBCHH4mNO6oDcvE3/7TvZ6LKr94f54ubLe2ySgki';

class AuthService {
  /**
   * Vérification de la configuration JWT
   */
  _checkJwtConfig() {
    if (!JWT_SECRET || !JWT_REFRESH_SECRET) {
      console.error('❌ JWT Configuration manquante!');
      throw new Error('Configuration JWT invalide. Vérifiez les variables d\'environnement.');
    }
  }

  /**
   * ✅ Génération des tokens JWT - CORRIGÉ
   * Ajoute userId ET id pour compatibilité Socket
   */
  _generateTokens(user) {
    this._checkJwtConfig();
    
    console.log('🔑 Generating tokens for user:', user.email);
    
    // ✅ Payload avec userId ET id pour compatibilité
    const payload = {
      userId: user._id.toString(),  // ✅ Pour Socket.io
      id: user._id.toString(),      // ✅ Pour compatibilité
      email: user.email,
      role: user.role,
    };

    // Access token (court terme)
    const accessToken = jwt.sign(
      { ...payload, type: 'access' },
      JWT_SECRET,
      { expiresIn: config.jwt?.expiresIn || '15m' }
    );

    // Refresh token (long terme)
    const refreshToken = jwt.sign(
      { 
        userId: user._id.toString(),
        id: user._id.toString(), 
        type: 'refresh' 
      },
      JWT_REFRESH_SECRET,
      { expiresIn: config.jwt?.refreshExpiresIn || '7d' }
    );

    return { accessToken, refreshToken };
  }

  /**
   * Hashage d'un token pour stockage sécurisé
   */
  _hashToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  /**
   * Inscription d'un nouvel utilisateur
   */
  async register(userData) {
    const { firstName, lastName, email, password, role, phone, city } = userData;

    // Vérification email unique
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw ApiError.conflict(`Un compte avec l'email '${email}' existe déjà.`);
    }

    // Création utilisateur
    const user = new User({
      firstName,
      lastName,
      email: email.toLowerCase(),
      passwordHash: password,
      role: role || 'contributor',
      phone,
      city,
      isActive: true,
      isEmailVerified: false,
      onlineStatus: 'offline',
      status: 'active'
    });

    await user.save();

    logger.info(`Nouvel utilisateur inscrit: ${user.email}`);

    return user.toSafeObject();
  }

  /**
   * ✅ Connexion utilisateur - CORRIGÉ
   * Vérifie que l'utilisateur est actif avant de générer le token
   */
  async login(email, password, ip = null, userAgent = null) {
    // Récupérer l'utilisateur avec les champs nécessaires
    const user = await User.findOne({ email: email.toLowerCase() }).select(
      '+passwordHash +loginAttempts +lockUntil +refreshTokens'
    );

    if (!user) {
      throw ApiError.unauthorized('Email ou mot de passe incorrect.');
    }

    // Vérifier si le compte est verrouillé
    if (user.isLocked) {
      const lockTime = Math.ceil((user.lockUntil - Date.now()) / 60000);
      throw ApiError.unauthorized(
        `Compte verrouillé. Réessayez dans ${lockTime} minute(s).`
      );
    }

    // ✅ Vérifier si l'utilisateur est actif
    if (!user.isActive) {
      throw ApiError.unauthorized('Compte désactivé. Contactez un administrateur.');
    }

    // ✅ Vérifier si l'utilisateur est bloqué
    if (user.status === 'blocked') {
      throw ApiError.unauthorized('Compte bloqué. Contactez un administrateur.');
    }

    // Vérification du mot de passe
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      await user.incLoginAttempts();
      const remainingAttempts = Math.max(0, 5 - (user.loginAttempts + 1));
      throw ApiError.unauthorized(
        `Email ou mot de passe incorrect. ${remainingAttempts} tentative(s) restante(s).`
      );
    }

    // Réinitialiser les tentatives de connexion
    if (user.loginAttempts > 0) {
      await user.resetLoginAttempts();
    }

    // ✅ Mettre à jour le statut en ligne
    user.onlineStatus = 'online';
    user.lastSeen = new Date();

    // Générer les tokens
    const tokens = this._generateTokens(user);

    // Sauvegarder le refresh token (hashé pour sécurité)
    const hashedRefreshToken = this._hashToken(tokens.refreshToken);
    await user.addRefreshToken(hashedRefreshToken);

    // Mettre à jour les infos de connexion
    user.lastLogin = new Date();
    user.lastIp = ip;
    user.lastUserAgent = userAgent;

    // Log d'activité
    if (!user.activityLog) user.activityLog = [];
    user.activityLog.push({
      action: 'login',
      ip,
      userAgent,
      timestamp: new Date(),
    });
    
    // Limiter la taille du log
    if (user.activityLog.length > 50) {
      user.activityLog = user.activityLog.slice(-50);
    }

    await user.save({ validateBeforeSave: false });

    logger.info(`Connexion réussie: ${user.email} [${ip}]`);

    return {
      user: user.toSafeObject(),
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken
    };
  }

  /**
   * Rafraîchissement du token
   */
  async refreshTokens(refreshToken) {
    if (!refreshToken) {
      throw ApiError.unauthorized('Refresh token manquant.');
    }

    // Nettoyer le token
    const cleanToken = refreshToken.trim().replace(/^["']|["']$/g, '');
    
    // Vérification du refresh token
    let decoded;
    try {
      decoded = jwt.verify(cleanToken, JWT_REFRESH_SECRET);
    } catch (error) {
      logger.error(`Erreur vérification refresh token: ${error.message}`);
      if (error.name === 'TokenExpiredError') {
        throw ApiError.unauthorized('Refresh token expiré. Veuillez vous reconnecter.');
      }
      throw ApiError.unauthorized('Refresh token invalide. Veuillez vous reconnecter.');
    }

    if (decoded.type !== 'refresh') {
      throw ApiError.unauthorized('Type de token invalide.');
    }

    // ✅ Récupérer l'ID depuis userId ou id
    const userId = decoded.userId || decoded.id;
    if (!userId) {
      throw ApiError.unauthorized('Refresh token invalide: ID manquant.');
    }

    // Récupérer l'utilisateur
    const user = await User.findById(userId).select('+refreshTokens');

    if (!user) {
      throw ApiError.unauthorized('Utilisateur introuvable.');
    }

    if (!user.isActive) {
      throw ApiError.unauthorized('Compte désactivé.');
    }

    // Vérifier si le refresh token existe
    const hashedToken = this._hashToken(cleanToken);
    const tokenExists = user.refreshTokens && user.refreshTokens.includes(hashedToken);
    
    if (!tokenExists) {
      // Token réutilisé (possible vol) → invalider toutes les sessions
      user.refreshTokens = [];
      await user.save({ validateBeforeSave: false });
      logger.warn(`⚠️ Possible réutilisation de refresh token détectée: userId=${user._id}`);
      throw ApiError.unauthorized('Session invalide. Veuillez vous reconnecter.');
    }

    // Générer nouveaux tokens
    const tokens = this._generateTokens(user);

    // Remplacer l'ancien refresh token par le nouveau
    await user.removeRefreshToken(hashedToken);
    const newHashedRefreshToken = this._hashToken(tokens.refreshToken);
    await user.addRefreshToken(newHashedRefreshToken);

    logger.info(`Tokens rafraîchis: userId=${user._id}`);

    return {
      user: user.toSafeObject(),
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken
    };
  }

  /**
   * Déconnexion
   */
  async logout(userId, refreshToken) {
    const user = await User.findById(userId).select('+refreshTokens');
    if (!user) return;

    // ✅ Mettre à jour le statut en ligne
    user.onlineStatus = 'offline';
    user.lastSeen = new Date();

    if (refreshToken) {
      const hashedToken = this._hashToken(refreshToken);
      await user.removeRefreshToken(hashedToken);
    }

    await user.save({ validateBeforeSave: false });
    logger.info(`Déconnexion: userId=${userId}`);
  }

  /**
   * Mot de passe oublié - Envoi d'email de réinitialisation
   */
  async forgotPassword(email) {
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return { message: 'Si cet email existe, un lien de réinitialisation a été envoyé.' };
    }

    // Générer un token de réinitialisation
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedResetToken = this._hashToken(resetToken);
    
    user.passwordResetToken = hashedResetToken;
    user.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await user.save({ validateBeforeSave: false });

    logger.info(`[DEV] Reset token for ${email}: ${resetToken}`);
    logger.info(`[DEV] Reset link: http://localhost:3000/auth/reset-password/${resetToken}`);

    return { message: 'Si cet email existe, un lien de réinitialisation a été envoyé.' };
  }

  /**
   * Réinitialisation du mot de passe
   */
  async resetPassword(token, newPassword) {
    const hashedToken = this._hashToken(token);

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    }).select('+passwordResetToken +passwordResetExpires +refreshTokens');

    if (!user) {
      throw ApiError.badRequest('Token de réinitialisation invalide ou expiré.');
    }

    user.passwordHash = newPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.refreshTokens = [];
    
    await user.save();

    logger.info(`Mot de passe réinitialisé: userId=${user._id}`);

    return { message: 'Mot de passe réinitialisé avec succès.' };
  }

  /**
   * Vérification d'email
   */
  async verifyEmail(token) {
    const hashedToken = this._hashToken(token);

    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpires: { $gt: Date.now() },
    });

    if (!user) {
      throw ApiError.badRequest('Token de vérification invalide ou expiré.');
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save({ validateBeforeSave: false });

    logger.info(`Email vérifié: ${user.email}`);

    return { message: 'Email vérifié avec succès.' };
  }

  /**
   * Changement de mot de passe (utilisateur connecté)
   */
  async changePassword(userId, currentPassword, newPassword) {
    const user = await User.findById(userId).select('+passwordHash +refreshTokens');

    if (!user) {
      throw ApiError.notFound('Utilisateur introuvable.');
    }

    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      throw ApiError.badRequest('Mot de passe actuel incorrect.');
    }

    user.passwordHash = newPassword;
    user.refreshTokens = [];
    await user.save();

    logger.info(`Mot de passe changé: userId=${userId}`);

    return { message: 'Mot de passe modifié avec succès.' };
  }

  /**
   * Récupérer un utilisateur par son ID (avec vérification)
   */
  async getUserById(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw ApiError.notFound('Utilisateur non trouvé');
    }
    if (!user.isActive) {
      throw ApiError.unauthorized('Compte désactivé');
    }
    return user.toSafeObject();
  }
}

export default new AuthService();