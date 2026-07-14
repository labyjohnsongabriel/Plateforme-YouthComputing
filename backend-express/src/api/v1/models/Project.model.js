// src/api/v1/models/Project.model.js
import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Le titre est requis'],
      trim: true,
      minlength: [3, 'Le titre doit contenir au moins 3 caractères'],
      maxlength: [150, 'Le titre ne peut pas dépasser 150 caractères']
    },
    slug: { 
      type: String, 
      unique: true, 
      lowercase: true,
      index: true
    },
    description: {
      type: String,
      required: [true, 'La description est requise'],
      minlength: [10, 'La description doit contenir au moins 10 caractères']
    },
    shortDescription: {
      type: String,
      maxlength: [300, 'La description courte ne peut pas dépasser 300 caractères'],
    },
    objectives: [String],
    impact: {
      description: String,
      beneficiaries: Number,
      metrics: [{ label: String, value: String }],
    },
    // ✅ Ajout d'un champ simple pour l'impact textuel
    impactText: {
      type: String,
      maxlength: [500, "L'impact ne peut pas dépasser 500 caractères"]
    },
    technologies: [String],
    images: [
      {
        url: String,
        publicId: String,
        caption: String,
        isMain: { type: Boolean, default: false },
      },
    ],
    // ✅ Ajout des champs image simple
    image: String,
    gallery: [String],
    year: {
      type: Number,
      required: true,
      min: [2000, "L'année doit être au moins 2000"],
      max: [new Date().getFullYear() + 5, "L'année ne peut pas dépasser l'année en cours + 5"]
    },
    category: {
      type: String,
      required: true,
      enum: [
        'application',
        'formation',
        'evenement',
        'communaute',
        'infrastructure',
        'recherche',
        'autre',
        // ✅ Ajout des catégories manquantes
        'education',
        'sante',
        'agriculture',
        'tech',
        'social',
        'environnement'
      ],
    },
    status: {
      type: String,
      enum: ['planifie', 'en_cours', 'termine', 'suspendu'],  // ✅ Ajout de 'planifie'
      default: 'planifie'
    },
    // ✅ Ajout du champ progress
    progress: {
      type: Number,
      min: [0, 'La progression ne peut pas être inférieure à 0'],
      max: [100, 'La progression ne peut pas dépasser 100'],
      default: 0
    },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: false },
    partners: [String],
    // ✅ Modification pour accepter à la fois des IDs et des objets
    teamMembers: [{
      type: mongoose.Schema.Types.Mixed,
      ref: 'TeamMember'
    }],
    // ✅ Ajout d'un champ pour les membres inline
    teamMembersInline: [{
      name: { type: String, required: true },
      role: { type: String, required: true },
      photo: String,
      linkedin: String
    }],
    tags: [String],
    externalLink: String,
    githubLink: String,
    github: String,  // ✅ Ajout pour compatibilité
    demo: String,    // ✅ Ajout
    location: String, // ✅ Ajout
    startDate: Date,  // ✅ Ajout
    endDate: Date,    // ✅ Ajout
    budget: Number,   // ✅ Ajout
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

// Index existants
projectSchema.index({ slug: 1 }, { unique: true });
projectSchema.index({ category: 1 });
projectSchema.index({ year: -1 });
projectSchema.index({ isFeatured: 1, isPublished: 1 });
projectSchema.index({ title: 'text', description: 'text', tags: 'text' });

// ✅ Virtual pour progress (optionnel)
projectSchema.virtual('progressPercent').get(function() {
  if (this.status === 'termine') return 100;
  if (this.status === 'planifie') return 0;
  return this.progress || 0;
});

const Project = mongoose.model('Project', projectSchema);
export default Project;