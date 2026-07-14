// src/models/Partner.model.js
const mongoose = require('mongoose');

/**
 * Schéma du partenaire
 */
const PartnerSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Le nom est requis'],
            trim: true,
            unique: true,
            maxlength: [100, 'Le nom ne peut pas dépasser 100 caractères']
        },
        logo: {
            type: String,
            trim: true,
            default: null
        },
        type: {
            type: String,
            enum: ['financier', 'technique', 'institutionnel', 'mediatique', 'formation', 'recherche'],
            required: [true, 'Le type de partenaire est requis']
        },
        description: {
            type: String,
            required: [true, 'La description est requise'],
            maxlength: [500, 'La description ne peut pas dépasser 500 caractères']
        },
        website: {
            type: String,
            trim: true,
            default: null
        },
        email: {
            type: String,
            trim: true,
            lowercase: true,
            match: [/^\S+@\S+\.\S+$/, 'Veuillez entrer un email valide'],
            default: null
        },
        phone: {
            type: String,
            trim: true,
            default: null
        },
        address: {
            type: String,
            trim: true,
            default: null
        },
        isActive: {
            type: Boolean,
            default: true
        },
        isFeatured: {
            type: Boolean,
            default: false
        },
        order: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

// Index pour les recherches textuelles
PartnerSchema.index({ name: 'text', description: 'text' });

// Middleware pour mettre à jour updatedAt
PartnerSchema.pre('save', function(next) {
    this.updatedAt = new Date();
    next();
});

// Virtual pour obtenir le libellé du type
PartnerSchema.virtual('typeLabel').get(function() {
    const labels = {
        financier: 'Partenaire Financier',
        technique: 'Partenaire Technique',
        institutionnel: 'Partenaire Institutionnel',
        mediatique: 'Partenaire Média',
        formation: 'Partenaire Formation',
        recherche: 'Partenaire Recherche'
    };
    return labels[this.type] || this.type;
});

// Virtual pour obtenir l'icône du type
PartnerSchema.virtual('typeIcon').get(function() {
    const icons = {
        financier: '💰',
        technique: '💻',
        institutionnel: '🏛️',
        mediatique: '📺',
        formation: '🎓',
        recherche: '🔬'
    };
    return icons[this.type] || '🤝';
});

// Virtual pour obtenir la couleur du type
PartnerSchema.virtual('typeColor').get(function() {
    const colors = {
        financier: '#10B981',
        technique: '#3B82F6',
        institutionnel: '#8B5CF6',
        mediatique: '#EC4899',
        formation: '#F59E0B',
        recherche: '#06B6D4'
    };
    return colors[this.type] || '#6B7280';
});

const Partner = mongoose.models.Partner || mongoose.model('Partner', PartnerSchema);

module.exports = Partner;