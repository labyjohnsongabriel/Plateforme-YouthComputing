import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import config from '../../../config/index.js';

export const ROLES = {
  VISITOR: 'visitor',
  CONTRIBUTOR: 'contributor',
  EDITOR: 'editor',
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin',
};

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, 'Le prénom est requis'],
      trim: true,
      maxlength: [50, 'Le prénom ne peut pas dépasser 50 caractères'],
    },
    lastName: {
      type: String,
      required: [true, 'Le nom est requis'],
      trim: true,
      maxlength: [50, 'Le nom ne peut pas dépasser 50 caractères'],
    },
    email: {
      type: String,
      required: [true, "L'email est requis"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Format email invalide'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Le mot de passe est requis'],
      select: false,
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.CONTRIBUTOR,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    city: {
      type: String,
      trim: true,
      default: '',
    },
    username: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
      validate: {
        validator: function(value) {
          if (value === null || value === undefined) return true;
          return value.trim().length > 0;
        },
        message: 'Le nom d\'utilisateur ne peut pas être vide'
      },
      set: function(value) {
        if (value === '' || value === null || value === undefined) {
          return null;
        }
        return value.trim().toLowerCase();
      }
    },
    avatar: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'blocked', 'pending'],
      default: 'active',
    },
    onlineStatus: {
      type: String,
      enum: ['online', 'offline', 'busy', 'away'],
      default: 'offline',
    },
    lastSeen: {
      type: Date,
      default: Date.now,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: {
      type: String,
      select: false,
    },
    emailVerificationExpires: {
      type: Date,
      select: false,
    },
    passwordResetToken: {
      type: String,
      select: false,
    },
    passwordResetExpires: {
      type: Date,
      select: false,
    },
    refreshTokens: {
      type: [String],
      select: false,
      default: [],
    },
    lastLogin: Date,
    lastActivity: Date,
    lastIp: String,
    lastUserAgent: String,
    loginAttempts: {
      type: Number,
      default: 0,
      select: false,
    },
    lockUntil: {
      type: Date,
      select: false,
    },
    preferences: {
      notifications: { type: Boolean, default: true },
      newsletter: { type: Boolean, default: false },
      language: { type: String, default: 'fr' },
    },
    activityLog: [
      {
        action: String,
        ip: String,
        userAgent: String,
        timestamp: { type: Date, default: Date.now },
      },
    ],
    stats: {
      formations: { type: Number, default: 0 },
      projects: { type: Number, default: 0 },
      articles: { type: Number, default: 0 },
      badges: { type: Number, default: 0 },
      points: { type: Number, default: 0 },
    },
    badges: [{
      badgeId: mongoose.Schema.Types.ObjectId,
      name: String,
      earnedAt: { type: Date, default: Date.now },
    }],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Index
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });
userSchema.index({ status: 1 });
userSchema.index({ onlineStatus: 1 });
userSchema.index({ username: 1 }, { unique: true, sparse: true });

// Virtual
userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

userSchema.virtual('isLocked').get(function () {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

// Pre-save Hook
userSchema.pre('save', function (next) {
  if (this.isModified('isActive')) {
    this.status = this.isActive ? 'active' : 'inactive';
  }
  if (this.isModified('status')) {
    this.isActive = this.status === 'active';
  }
  
  if (this.username === '' || this.username === null || this.username === undefined) {
    this.username = null;
  }
  
  next();
});

// Pre-save Hook pour le mot de passe
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();

  try {
    const salt = await bcrypt.genSalt(config.bcrypt?.rounds || 10);
    this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// ✅ Méthode comparePassword CORRIGÉE
userSchema.methods.comparePassword = async function (candidatePassword) {
  try {
    // Vérification que le mot de passe existe
    if (!candidatePassword) {
      console.error('❌ comparePassword: Mot de passe candidat manquant');
      return false;
    }
    
    // Vérification que passwordHash existe
    if (!this.passwordHash) {
      console.error('❌ comparePassword: passwordHash manquant pour:', this.email);
      return false;
    }
    
    // Vérification que les deux sont des strings
    if (typeof candidatePassword !== 'string') {
      console.error('❌ comparePassword: Mot de passe candidat n\'est pas une string');
      return false;
    }
    
    if (typeof this.passwordHash !== 'string') {
      console.error('❌ comparePassword: passwordHash n\'est pas une string');
      return false;
    }
    
    // Comparaison avec bcrypt
    const isMatch = await bcrypt.compare(candidatePassword, this.passwordHash);
    return isMatch;
  } catch (error) {
    console.error('❌ Erreur dans comparePassword:', error);
    console.error('❌ Email:', this.email);
    return false;
  }
};

userSchema.methods.incLoginAttempts = async function () {
  const LOCK_TIME = 2 * 60 * 60 * 1000; // 2h
  const MAX_ATTEMPTS = 5;

  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $set: { loginAttempts: 1 },
      $unset: { lockUntil: 1 },
    });
  }

  const updates = { $inc: { loginAttempts: 1 } };
  if (this.loginAttempts + 1 >= MAX_ATTEMPTS && !this.isLocked) {
    updates.$set = { lockUntil: Date.now() + LOCK_TIME };
  }

  return this.updateOne(updates);
};

userSchema.methods.resetLoginAttempts = function () {
  return this.updateOne({
    $set: { loginAttempts: 0 },
    $unset: { lockUntil: 1 },
  });
};

userSchema.methods.addRefreshToken = async function (token) {
  const MAX_SESSIONS = 5;
  this.refreshTokens = [token, ...(this.refreshTokens || [])].slice(0, MAX_SESSIONS);
  return this.save({ validateBeforeSave: false });
};

userSchema.methods.removeRefreshToken = async function (token) {
  this.refreshTokens = (this.refreshTokens || []).filter((t) => t !== token);
  return this.save({ validateBeforeSave: false });
};

userSchema.methods.hasRole = function (...roles) {
  return roles.includes(this.role);
};

userSchema.methods.canManageContent = function () {
  return [ROLES.EDITOR, ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(this.role);
};

userSchema.methods.updateOnlineStatus = function (status) {
  const validStatuses = ['online', 'offline', 'busy', 'away'];
  if (!validStatuses.includes(status)) return Promise.resolve(this);
  
  this.onlineStatus = status;
  this.lastSeen = new Date();
  return this.save();
};

userSchema.methods.getAvatarUrl = function() {
  if (!this.avatar) return null;
  if (typeof this.avatar === 'string') return this.avatar;
  if (this.avatar && typeof this.avatar === 'object' && this.avatar.url) {
    return this.avatar.url;
  }
  return null;
};

userSchema.methods.generateUniqueUsername = async function (baseUsername) {
  if (!baseUsername) {
    baseUsername = `${this.firstName.toLowerCase()}.${this.lastName.toLowerCase()}`
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9.]/g, '');
  }
  
  let username = baseUsername;
  let counter = 1;
  
  while (await this.constructor.findOne({ username })) {
    username = `${baseUsername}${counter}`;
    counter++;
  }
  
  return username;
};

// Méthodes statiques
userSchema.statics.ROLES = ROLES;

userSchema.statics.findByEmail = function (email) {
  return this.findOne({ email: email.toLowerCase() });
};

userSchema.statics.findByEmailWithPassword = function (email) {
  return this.findOne({ email: email.toLowerCase() }).select('+passwordHash +loginAttempts +lockUntil +refreshTokens');
};

userSchema.statics.getOnlineUsers = function () {
  return this.find({ 
    onlineStatus: { $in: ['online', 'busy'] },
    isActive: true,
    status: 'active'
  })
    .select('firstName lastName email avatar onlineStatus role')
    .lean();
};

// toSafeObject
userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.refreshTokens;
  delete obj.emailVerificationToken;
  delete obj.passwordResetToken;
  delete obj.loginAttempts;
  delete obj.lockUntil;
  delete obj.__v;
  return obj;
};

// toJSON
userSchema.set('toJSON', {
  transform: function(doc, ret) {
    if (ret.avatar) {
      if (typeof ret.avatar === 'object' && ret.avatar.url) {
        ret.avatar = ret.avatar.url;
      }
    }
    return ret;
  }
});

// Pre-validate
userSchema.pre('validate', function (next) {
  if (this.isActive === undefined) {
    this.isActive = this.status === 'active';
  }
  if (this.status === undefined) {
    this.status = this.isActive ? 'active' : 'inactive';
  }
  
  if (this.username === '' || this.username === null || this.username === undefined) {
    this.username = null;
  }
  
  next();
});

const User = mongoose.model('User', userSchema);

export default User;
export { ROLES as USER_ROLES };