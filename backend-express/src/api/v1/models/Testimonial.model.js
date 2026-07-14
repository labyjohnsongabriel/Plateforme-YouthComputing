// src/api/v1/models/Testimonial.model.js
import mongoose from 'mongoose';

const testimonialSchema = new mongoose.Schema(
    {
        author: {
            type: String,
            required: [true, "Le nom de l'auteur est requis"],
            trim: true,
            maxlength: [100, "Le nom ne peut pas dépasser 100 caractères"],
        },
        role: {
            type: String,
            required: [true, "La fonction est requise"],
            trim: true,
            maxlength: [100, "La fonction ne peut pas dépasser 100 caractères"],
        },
        company: {
            type: String,
            trim: true,
            maxlength: [100, "Le nom de l'entreprise ne peut pas dépasser 100 caractères"],
            default: null,
        },
        avatar: {
            type: String,
            trim: true,
            default: null,
        },
        content: {
            type: String,
            required: [true, "Le témoignage est requis"],
            trim: true,
            maxlength: [2000, "Le témoignage ne peut pas dépasser 2000 caractères"],
        },
        rating: {
            type: Number,
            required: true,
            min: [1, "La note doit être au moins 1"],
            max: [5, "La note ne peut pas dépasser 5"],
            default: 5,
        },
        isPublished: {
            type: Boolean,
            default: false,
        },
        isFeatured: {
            type: Boolean,
            default: false,
        },
        order: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true }
);

// Index pour les performances
testimonialSchema.index({ isPublished: 1 });
testimonialSchema.index({ isFeatured: 1 });
testimonialSchema.index({ order: 1 });
testimonialSchema.index({ rating: -1 });

// Middleware pre-save pour nettoyer les données
testimonialSchema.pre('save', function(next) {
    if (this.company === '') this.company = null;
    if (this.avatar === '') this.avatar = null;
    next();
});

const Testimonial = mongoose.model('Testimonial', testimonialSchema);
export default Testimonial;