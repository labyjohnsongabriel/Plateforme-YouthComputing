// src/api/v1/models/TeamMember.model.js
import mongoose from 'mongoose';

const teamMemberSchema = new mongoose.Schema(
    {
        firstName: {
            type: String,
            required: [true, 'Le prénom est requis'],
            trim: true,
            minlength: [2, 'Le prénom doit contenir au moins 2 caractères'],
            maxlength: [50, 'Le prénom ne peut pas dépasser 50 caractères'],
        },
        lastName: {
            type: String,
            required: [true, 'Le nom est requis'],
            trim: true,
            minlength: [2, 'Le nom doit contenir au moins 2 caractères'],
            maxlength: [50, 'Le nom ne peut pas dépasser 50 caractères'],
        },
        email: {
            type: String,
            required: [true, 'L\'email est requis'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Format d\'email invalide'],
        },
        phone: {
            type: String,
            trim: true,
            maxlength: [20, 'Le téléphone ne peut pas dépasser 20 caractères'],
        },
        position: {
            type: String,
            required: [true, 'Le poste est requis'],
            trim: true,
            maxlength: [100, 'Le poste ne peut pas dépasser 100 caractères'],
        },
        department: {
            type: String,
            required: [true, 'Le département est requis'],
            enum: {
                values: ['direction', 'pedagogie', 'communication', 'technique', 'administration', 'partenariat'],
                message: 'Département invalide',
            },
        },
        specialty: {
            type: String,
            trim: true,
            maxlength: [100, 'La spécialité ne peut pas dépasser 100 caractères'],
        },
        bio: {
            type: String,
            trim: true,
            maxlength: [1000, 'La bio ne peut pas dépasser 1000 caractères'],
        },
        avatar: {
            url: {
                type: String,
                default: null,
            },
            publicId: {
                type: String,
                default: null,
            },
        },
        socialLinks: {
            linkedin: {
                type: String,
                trim: true,
                default: null,
            },
            github: {
                type: String,
                trim: true,
                default: null,
            },
            twitter: {
                type: String,
                trim: true,
                default: null,
            },
            facebook: {
                type: String,
                trim: true,
                default: null,
            },
            instagram: {
                type: String,
                trim: true,
                default: null,
            },
            website: {
                type: String,
                trim: true,
                default: null,
            },
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        isFounder: {
            type: Boolean,
            default: false,
        },
        displayOrder: {
            type: Number,
            default: 0,
        },
        joinedAt: {
            type: Date,
            default: Date.now,
        },
    },
    { 
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

// Index pour la recherche
teamMemberSchema.index({ firstName: 'text', lastName: 'text', email: 'text', position: 'text' });
teamMemberSchema.index({ department: 1 });
teamMemberSchema.index({ isActive: 1 });
teamMemberSchema.index({ displayOrder: 1 });
teamMemberSchema.index({ email: 1 }, { unique: true });

// Virtual pour le nom complet
teamMemberSchema.virtual('fullName').get(function () {
    return `${this.firstName} ${this.lastName}`;
});

// Middleware pre-save pour nettoyer les données
teamMemberSchema.pre('save', function(next) {
    // Nettoyer les champs optionnels vides
    if (this.phone === '') this.phone = undefined;
    if (this.specialty === '') this.specialty = undefined;
    if (this.bio === '') this.bio = undefined;
    
    // Nettoyer les réseaux sociaux vides
    if (this.socialLinks) {
        Object.keys(this.socialLinks).forEach(key => {
            if (this.socialLinks[key] === '') {
                this.socialLinks[key] = undefined;
            }
        });
    }
    
    next();
});

const TeamMember = mongoose.model('TeamMember', teamMemberSchema);
export default TeamMember;