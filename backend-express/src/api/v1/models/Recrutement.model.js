// src/api/v1/models/Recrutement.model.js
import mongoose from 'mongoose';

const recrutementSchema = new mongoose.Schema(
    {
        titre: {
            type: String,
            required: [true, 'Le titre est requis'],
            trim: true,
            minlength: [5, 'Le titre doit contenir au moins 5 caractères'],
            maxlength: [150, 'Le titre ne peut pas dépasser 150 caractères'],
        },
        slug: {
            type: String,
            unique: true,
            lowercase: true,
            trim: true,
        },
        description: {
            type: String,
            required: [true, 'La description est requise'],
            trim: true,
            maxlength: [5000, 'La description ne peut pas dépasser 5000 caractères'],
        },
        type: {
            type: String,
            required: [true, 'Le type est requis'],
            enum: ['cdi', 'cdd', 'stage', 'alternance', 'freelance', 'volontariat'],
            default: 'cdi',
        },
        contrat: {
            type: String,
            enum: ['plein_temps', 'mi_temps', 'flexible'],
            default: 'plein_temps',
        },
        localisation: {
            type: String,
            required: [true, 'La localisation est requise'],
            trim: true,
        },
        remote: {
            type: Boolean,
            default: false,
        },
        departement: {
            type: String,
            required: [true, 'Le département est requis'],
            enum: ['technique', 'pedagogie', 'communication', 'administration', 'commercial', 'direction'],
        },
        competences: [{
            type: String,
            trim: true,
        }],
        experience: {
            min: { type: Number, default: 0 },
            max: { type: Number, default: 10 },
        },
        niveau: {
            type: String,
            enum: ['debutant', 'junior', 'confirmé', 'senior', 'expert'],
            default: 'junior',
        },
        salaire: {
            min: { type: Number, default: null },
            max: { type: Number, default: null },
            devise: { type: String, default: 'Ar' },
            aNegocier: { type: Boolean, default: true },
        },
        avantages: [{
            type: String,
            trim: true,
        }],
        missions: [{
            type: String,
            trim: true,
        }],
        profilRecherche: {
            type: String,
            trim: true,
        },
        dateLimite: {
            type: Date,
            required: [true, 'La date limite est requise'],
        },
        isPublished: {
            type: Boolean,
            default: false,
        },
        isFeatured: {
            type: Boolean,
            default: false,
        },
        isUrgent: {
            type: Boolean,
            default: false,
        },
        views: {
            type: Number,
            default: 0,
        },
        candidaturesCount: {
            type: Number,
            default: 0,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    { timestamps: true }
);

// Index pour les recherches
recrutementSchema.index({ titre: 'text', description: 'text', competences: 'text' });
recrutementSchema.index({ type: 1 });
recrutementSchema.index({ departement: 1 });
recrutementSchema.index({ isPublished: 1 });
recrutementSchema.index({ dateLimite: 1 });
recrutementSchema.index({ isUrgent: 1 });
recrutementSchema.index({ isFeatured: 1 });

// Middleware pre-save pour générer le slug
recrutementSchema.pre('save', async function(next) {
    if (this.isModified('titre')) {
        const baseSlug = this.titre
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');
        
        let slug = baseSlug;
        let counter = 1;
        
        while (await mongoose.model('Recrutement').findOne({ slug, _id: { $ne: this._id } })) {
            slug = `${baseSlug}-${counter}`;
            counter++;
        }
        
        this.slug = slug;
    }
    next();
});

const Recrutement = mongoose.model('Recrutement', recrutementSchema);
export default Recrutement;