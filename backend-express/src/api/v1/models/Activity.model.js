// src/api/v1/models/Activity.model.js
import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Le titre est requis'],
    trim: true,
    maxlength: [200, 'Le titre ne peut pas dépasser 200 caractères'],
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'La description est requise'],
    trim: true,
  },
  content: {
    type: String,
    trim: true,
  },
  type: {
    type: String,
    enum: ['formation', 'evenement', 'atelier', 'webinaire', 'meetup', 'autre'],
    required: [true, 'Le type est requis'],
  },
  status: {
    type: String,
    enum: ['planifiee', 'en_cours', 'terminee', 'annulee'],
    default: 'planifiee',
  },
  startDate: {
    type: Date,
    required: [true, 'La date de début est requise'],
  },
  endDate: {
    type: Date,
    required: [true, 'La date de fin est requise'],
  },
  location: {
    type: String,
    trim: true,
  },
  maxParticipants: {
    type: Number,
    default: 0,
    min: 0,
  },
  currentParticipants: {
    type: Number,
    default: 0,
    min: 0,
  },
  image: {
    url: String,
    publicId: String,
  },
  price: {
    type: Number,
    default: 0,
    min: 0,
  },
  isFree: {
    type: Boolean,
    default: true,
  },
  isPublished: {
    type: Boolean,
    default: false,
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  tags: [{
    type: String,
    trim: true,
  }],
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  speakers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Index
activitySchema.index({ title: 'text', description: 'text', tags: 'text' });
activitySchema.index({ type: 1, status: 1 });
activitySchema.index({ startDate: 1, endDate: 1 });
activitySchema.index({ isPublished: 1 });

// Virtuals
activitySchema.virtual('isFull').get(function() {
  if (this.maxParticipants === 0) return false;
  return this.currentParticipants >= this.maxParticipants;
});

activitySchema.virtual('isActive').get(function() {
  if (this.status === 'annulee') return false;
  const now = new Date();
  return now >= this.startDate && now <= this.endDate;
});

// Pre-save
activitySchema.pre('save', function(next) {
  this.updatedAt = new Date();
  
  if (this.isModified('title')) {
    this.slug = this.title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }
  
  // Mettre à jour le statut automatiquement
  const now = new Date();
  if (this.status !== 'annulee') {
    if (this.endDate < now) {
      this.status = 'terminee';
    } else if (this.startDate <= now && this.endDate >= now) {
      this.status = 'en_cours';
    }
  }
  
  next();
});

// Méthodes statiques
activitySchema.statics = {
  // Obtenir les activités à venir
  getUpcoming(limit = 10) {
    return this.find({
      isPublished: true,
      status: { $in: ['planifiee', 'en_cours'] },
      startDate: { $gte: new Date() }
    })
      .sort({ startDate: 1 })
      .limit(limit);
  },

  // Obtenir les activités en cours
  getCurrent() {
    const now = new Date();
    return this.find({
      isPublished: true,
      status: 'en_cours',
      startDate: { $lte: now },
      endDate: { $gte: now }
    })
      .sort({ startDate: 1 });
  },

  // Recherche
  search(query, options = {}) {
    const { type, status, limit = 20, page = 1 } = options;
    
    const filter = {
      isPublished: true,
      $text: { $search: query }
    };
    
    if (type) filter.type = type;
    if (status) filter.status = status;
    
    return this.find(filter)
      .sort({ score: { $meta: 'textScore' }, startDate: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('organizer', 'firstName lastName email avatar')
      .populate('speakers', 'firstName lastName email avatar');
  },

  // Statistiques
  getStats() {
    return this.aggregate([
      {
        $group: {
          _id: '$status',
          total: { $sum: 1 },
          participants: { $sum: '$currentParticipants' }
        }
      }
    ]);
  }
};

const Activity = mongoose.model('Activity', activitySchema);
export default Activity;