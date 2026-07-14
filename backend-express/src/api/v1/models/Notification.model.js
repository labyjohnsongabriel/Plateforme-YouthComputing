import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  to: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  from: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  title: {
    type: String,
    required: [true, 'Le titre est requis'],
    trim: true,
    maxlength: [100, 'Le titre ne peut pas dépasser 100 caractères']
  },
  body: {
    type: String,
    required: [true, 'Le corps est requis'],
    trim: true,
    maxlength: [500, 'Le corps ne peut pas dépasser 500 caractères']
  },
  type: {
    type: String,
    enum: [
      'info', 'success', 'warning', 'error',
      'formation', 'project', 'badge', 'message',
      'system', 'admin', 'payment', 'reminder'
    ],
    default: 'info'
  },
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal'
  },
  link: {
    type: String,
    trim: true
  },
  image: {
    type: String
  },
  action: {
    label: String,
    url: String,
    icon: String
  },
  read: {
    type: Boolean,
    default: false,
    index: true
  },
  readAt: {
    type: Date
  },
  delivered: {
    type: Boolean,
    default: false
  },
  deliveredAt: {
    type: Date
  },
  sentByEmail: {
    type: Boolean,
    default: false
  },
  sentByPush: {
    type: Boolean,
    default: false
  },
  sentBySocket: {
    type: Boolean,
    default: false
  },
  expiresAt: {
    type: Date,
    index: true
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed
  },
  isDeleted: {
    type: Boolean,
    default: false,
    index: true
  },
  deletedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index composé pour les requêtes fréquentes
notificationSchema.index({ to: 1, createdAt: -1 });
notificationSchema.index({ to: 1, read: 1, createdAt: -1 });
notificationSchema.index({ to: 1, type: 1, createdAt: -1 });
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Pre-save middleware
notificationSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  
  if (this.isModified('read') && this.read === true && !this.readAt) {
    this.readAt = new Date();
  }
  
  if (this.isModified('delivered') && this.delivered === true && !this.deliveredAt) {
    this.deliveredAt = new Date();
  }
  
  next();
});

// Méthodes d'instance
notificationSchema.methods = {
  // Marquer comme lue
  markAsRead() {
    this.read = true;
    this.readAt = new Date();
    return this.save();
  },

  // Marquer comme délivrée
  markAsDelivered() {
    this.delivered = true;
    this.deliveredAt = new Date();
    return this.save();
  },

  // Supprimer (soft delete)
  softDelete() {
    this.isDeleted = true;
    this.deletedAt = new Date();
    return this.save();
  },

  // Formater pour l'affichage
  format() {
    return {
      id: this._id,
      to: this.to,
      from: this.from,
      title: this.title,
      body: this.body,
      type: this.type,
      priority: this.priority,
      link: this.link,
      image: this.image,
      action: this.action,
      read: this.read,
      readAt: this.readAt,
      delivered: this.delivered,
      deliveredAt: this.deliveredAt,
      sentByEmail: this.sentByEmail,
      sentByPush: this.sentByPush,
      sentBySocket: this.sentBySocket,
      expiresAt: this.expiresAt,
      metadata: this.metadata,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
};

// Statiques
notificationSchema.statics = {
  // Obtenir les notifications non lues
  getUnread(userId, limit = 50) {
    return this.find({
      to: userId,
      read: false,
      isDeleted: false,
      expiresAt: { $gt: new Date() }
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('from', 'firstName lastName email avatar')
      .lean();
  },

  // Obtenir toutes les notifications avec pagination
  getNotifications(userId, options = {}) {
    const {
      limit = 20,
      page = 1,
      type = null,
      read = null,
      startDate = null,
      endDate = null,
      sort = 'createdAt'
    } = options;

    const query = {
      to: userId,
      isDeleted: false,
      expiresAt: { $gt: new Date() }
    };

    if (type) query.type = type;
    if (read !== null) query.read = read;
    if (startDate) query.createdAt = { $gte: startDate };
    if (endDate) {
      query.createdAt = query.createdAt || {};
      query.createdAt.$lte = endDate;
    }

    const sortOption = {};
    sortOption[sort] = -1;

    return this.find(query)
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('from', 'firstName lastName email avatar')
      .lean();
  },

  // Marquer toutes comme lues
  markAllAsRead(userId) {
    return this.updateMany(
      {
        to: userId,
        read: false,
        isDeleted: false
      },
      {
        read: true,
        readAt: new Date()
      }
    );
  },

  // Supprimer les anciennes notifications
  cleanOldNotifications(days = 30) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    return this.deleteMany({
      read: true,
      createdAt: { $lt: cutoff }
    });
  },

  // Statistiques des notifications
  getStats(userId) {
    return this.aggregate([
      {
        $match: {
          to: userId,
          isDeleted: false
        }
      },
      {
        $group: {
          _id: '$type',
          total: { $sum: 1 },
          unread: {
            $sum: { $cond: [{ $eq: ['$read', false] }, 1, 0] }
          }
        }
      }
    ]);
  },

  // Notifications expirées
  getExpired() {
    return this.find({
      expiresAt: { $lt: new Date() },
      isDeleted: false
    });
  }
};

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;