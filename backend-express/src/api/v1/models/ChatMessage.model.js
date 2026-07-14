import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema({
  from: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  to: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  message: {
    type: String,
    required: [true, 'Le message est requis'],
    trim: true,
    maxlength: [5000, 'Le message ne peut pas dépasser 5000 caractères']
  },
  type: {
    type: String,
    enum: ['text', 'image', 'file', 'video', 'audio', 'location'],
    default: 'text'
  },
  file: {
    url: String,
    publicId: String,
    name: String,
    size: Number,
    mimeType: String
  },
  status: {
    type: String,
    enum: ['sent', 'delivered', 'read', 'failed'],
    default: 'sent'
  },
  readAt: {
    type: Date
  },
  deliveredAt: {
    type: Date
  },
  repliedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChatMessage'
  },
  reactions: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reaction: {
      type: String,
      enum: ['👍', '❤️', '😂', '😮', '😢', '🙏']
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedFor: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  metadata: {
    type: mongoose.Schema.Types.Mixed
  },
  createdAt: {
    type: Date,
    default: Date.now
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

// Index pour les requêtes fréquentes
chatMessageSchema.index({ from: 1, to: 1, createdAt: -1 });
chatMessageSchema.index({ to: 1, status: 1 });
chatMessageSchema.index({ 'reactions.user': 1 });
chatMessageSchema.index({ createdAt: -1 });

// Pre-save middleware
chatMessageSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === 'delivered') {
    this.deliveredAt = new Date();
  }
  if (this.isModified('status') && this.status === 'read') {
    this.readAt = new Date();
  }
  next();
});

// Méthodes d'instance
chatMessageSchema.methods = {
  // Marquer comme lu
  markAsRead() {
    this.status = 'read';
    this.readAt = new Date();
    return this.save();
  },

  // Marquer comme délivré
  markAsDelivered() {
    if (this.status === 'sent') {
      this.status = 'delivered';
      this.deliveredAt = new Date();
      return this.save();
    }
    return Promise.resolve(this);
  },

  // Ajouter une réaction
  addReaction(userId, reaction) {
    const existingReaction = this.reactions.find(
      r => r.user.toString() === userId.toString()
    );
    
    if (existingReaction) {
      existingReaction.reaction = reaction;
    } else {
      this.reactions.push({ user: userId, reaction });
    }
    
    return this.save();
  },

  // Supprimer une réaction
  removeReaction(userId) {
    this.reactions = this.reactions.filter(
      r => r.user.toString() !== userId.toString()
    );
    return this.save();
  },

  // Supprimer pour un utilisateur
  deleteForUser(userId) {
    if (!this.deletedFor.includes(userId)) {
      this.deletedFor.push(userId);
    }
    return this.save();
  }
};

// Statiques
chatMessageSchema.statics = {
  // Obtenir la conversation entre deux utilisateurs
  getConversation(user1Id, user2Id, limit = 50, before = null) {
    const query = {
      $or: [
        { from: user1Id, to: user2Id },
        { from: user2Id, to: user1Id }
      ],
      isDeleted: false,
      deletedFor: { $ne: user1Id }
    };

    if (before) {
      query.createdAt = { $lt: before };
    }

    return this.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('from', 'firstName lastName email avatar')
      .populate('to', 'firstName lastName email avatar')
      .lean();
  },

  // Obtenir les messages non lus
  getUnreadMessages(userId) {
    return this.find({
      to: userId,
      status: { $in: ['sent', 'delivered'] },
      isDeleted: false,
      deletedFor: { $ne: userId }
    })
      .populate('from', 'firstName lastName email avatar')
      .lean();
  },

  // Marquer tous comme lus
  markAllAsRead(userId, fromUserId = null) {
    const query = {
      to: userId,
      status: { $in: ['sent', 'delivered'] },
      isDeleted: false,
      deletedFor: { $ne: userId }
    };

    if (fromUserId) {
      query.from = fromUserId;
    }

    return this.updateMany(query, {
      status: 'read',
      readAt: new Date()
    });
  },

  // Obtenir les dernières conversations
  getRecentConversations(userId, limit = 20) {
    return this.aggregate([
      {
        $match: {
          $or: [{ from: userId }, { to: userId }],
          isDeleted: false,
          deletedFor: { $ne: userId }
        }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $group: {
          _id: {
            $cond: [
              { $eq: ['$from', userId] },
              '$to',
              '$from'
            ]
          },
          lastMessage: { $first: '$$ROOT' },
          unreadCount: {
            $sum: {
              $cond: [
                { $and: [
                  { $eq: ['$to', userId] },
                  { $in: ['$status', ['sent', 'delivered']] }
                ]},
                1,
                0
              ]
            }
          }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          _id: 1,
          user: {
            _id: 1,
            firstName: 1,
            lastName: 1,
            email: 1,
            avatar: 1,
            onlineStatus: 1
          },
          lastMessage: 1,
          unreadCount: 1
        }
      },
      { $sort: { 'lastMessage.createdAt': -1 } },
      { $limit: limit }
    ]);
  }
};

const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);

export default ChatMessage;