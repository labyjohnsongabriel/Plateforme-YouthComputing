// src/api/v1/models/Formation.model.js
import mongoose from 'mongoose';

const formationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Le titre est requis'],
    trim: true,
    maxlength: [200, 'Le titre ne peut pas dépasser 200 caractères']
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
    trim: true
  },
  description: {
    type: String,
    required: [true, 'La description est requise']
  },
  content: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    required: [true, 'La catégorie est requise'],
    enum: ['programmation', 'data', 'cybersecurite', 'cloud', 'marketing', 'design']
  },
  level: {
    type: String,
    required: [true, 'Le niveau est requis'],
    enum: ['debutant', 'intermediaire', 'avance']
  },
  duration: {
    type: String,
    default: ''
  },
  price: {
    amount: { type: Number, default: 0 },
    isFree: { type: Boolean, default: false },
    currency: { type: String, default: 'Ar' }
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  stats: {
    students: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    totalSessions: { type: Number, default: 0 }
  },
  prerequisites: [{ type: String, default: [] }],
  objectives: [{ type: String, default: [] }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual pour l'instructeur
formationSchema.virtual('instructor', {
  ref: 'User',
  localField: 'createdBy',
  foreignField: '_id',
  justOne: true
});

// Index pour la recherche
formationSchema.index({ title: 'text', description: 'text' });
formationSchema.index({ slug: 1 });
formationSchema.index({ category: 1 });
formationSchema.index({ level: 1 });
formationSchema.index({ isPublished: 1 });

const Formation = mongoose.models.Formation || mongoose.model('Formation', formationSchema);
export default Formation;