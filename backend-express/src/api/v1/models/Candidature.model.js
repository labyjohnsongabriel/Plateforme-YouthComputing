// src/api/v1/models/Candidature.model.js
import mongoose from 'mongoose';

const candidatureSchema = new mongoose.Schema(
    {
        recrutement: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Recrutement',
            required: true,
        },
        nom: {
            type: String,
            required: [true, 'Le nom est requis'],
            trim: true,
        },
        prenom: {
            type: String,
            required: [true, 'Le prénom est requis'],
            trim: true,
        },
        email: {
            type: String,
            required: [true, 'L\'email est requis'],
            lowercase: true,
            trim: true,
        },
        telephone: {
            type: String,
            required: [true, 'Le téléphone est requis'],
            trim: true,
        },
        cv: {
            url: { type: String, required: true },
            publicId: { type: String, required: true },
            originalName: { type: String },
        },
        lettreMotivation: {
            type: String,
            trim: true,
        },
        portfolio: {
            type: String,
            trim: true,
        },
        linkedin: {
            type: String,
            trim: true,
        },
        github: {
            type: String,
            trim: true,
        },
        disponibilite: {
            type: String,
            enum: ['immediate', '1_mois', '2_mois', '3_mois'],
            default: 'immediate',
        },
        salaireAttendu: {
            type: Number,
            default: null,
        },
        experience: {
            type: Number,
            default: 0,
        },
        niveauEtude: {
            type: String,
            enum: ['bac', 'bac+2', 'bac+3', 'bac+4', 'bac+5', 'doctorat'],
        },
        status: {
            type: String,
            enum: ['en_attente', 'acceptee', 'refusee', 'entretien'],
            default: 'en_attente',
        },
        notes: {
            type: String,
            trim: true,
        },
        viewedAt: Date,
        viewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        createdAt: Date,
        updatedAt: Date,
    },
    { timestamps: true }
);

// Index
candidatureSchema.index({ recrutement: 1 });
candidatureSchema.index({ email: 1 });
candidatureSchema.index({ status: 1 });

const Candidature = mongoose.model('Candidature', candidatureSchema);
export default Candidature;