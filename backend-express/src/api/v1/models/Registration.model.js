// src/api/v1/models/Registration.model.js
import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema(
  {
    session: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FormationSession',
      required: true,
    },
    formation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Formation',
    },
    // Données personnelles (visiteur non-inscrit)
    userName: {
      type: String,
      required: [true, 'Le nom est requis'],
      trim: true,
    },
    userEmail: {
      type: String,
      required: [true, "L'email est requis"],
      lowercase: true,
      trim: true,
    },
    userPhone: {
      type: String,
      trim: true,
    },
    motivation: {
      type: String,
      maxlength: [1000, 'La motivation ne peut pas dépasser 1000 caractères'],
    },
    status: {
      type: String,
      enum: ['en_attente', 'confirme', 'annule', 'liste_attente', 'absent', 'complete'],
      default: 'en_attente',
    },
    paymentStatus: {
      type: String,
      enum: ['non_requis', 'en_attente', 'paye', 'rembourse', 'echoue'],
      default: 'non_requis',
    },
    paymentDetails: {
      amount: Number,
      currency: { type: String, default: 'MGA' },
      method: String,
      transactionId: String,
      paidAt: Date,
    },
    confirmationSentAt: Date,
    reminderSentAt: Date,
    attendedAt: Date,
    notes: String, // Notes admin
    registrationNumber: {
      type: String,
      unique: true,
    },
  },
  { timestamps: true }
);

// Index
registrationSchema.index({ session: 1 });
registrationSchema.index({ userEmail: 1 });
registrationSchema.index({ status: 1 });
registrationSchema.index({ registrationNumber: 1 }, { unique: true });

// Génération du numéro d'inscription
registrationSchema.pre('save', function (next) {
  if (!this.registrationNumber) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    this.registrationNumber = `YC-${timestamp}-${random}`;
  }
  next();
});

const Registration = mongoose.model('Registration', registrationSchema);
export default Registration;