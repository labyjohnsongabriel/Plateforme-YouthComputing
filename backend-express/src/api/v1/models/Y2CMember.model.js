// src/api/v1/models/Y2CMember.model.js
import mongoose from 'mongoose';

const y2cMemberSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Le nom est requis'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "L'email est requis"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    studentId: {
      type: String,
      trim: true,
    },
    institution: {
      type: String,
      trim: true,
    },
    field: {
      type: String, // Domaine d'études
      trim: true,
    },
    status: {
      type: String,
      enum: ['actif', 'inactif', 'suspendu', 'en_attente'],
      default: 'en_attente',
    },
    membershipFeePaid: {
      type: Boolean,
      default: false,
    },
    membershipFeeAmount: {
      type: Number,
      default: 25000, // 25 000 Ar
    },
    membershipFeeDate: Date,
    badgeNumber: {
      type: String,
      unique: true,
      sparse: true,
    },
    badgeGeneratedAt: Date,
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: Date, // Date d'expiration de l'adhésion
    renewedAt: Date,
    activities: [
      {
        name: {
          type: String,
          enum: ['team_set_up', '3s', 'team_realize', 'coffreday', 'hack_a_town', 'autre'],
        },
        participatedAt: Date,
        notes: String,
      },
    ],
    skills: [String],
    bio: String,
    avatar: {
      url: String,
      publicId: String,
    },
    socialLinks: {
      linkedin: String,
      github: String,
      twitter: String,
    },
    validatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    validatedAt: Date,
    notes: String, // Notes admin
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

// Index
y2cMemberSchema.index({ email: 1 }, { unique: true });
y2cMemberSchema.index({ status: 1 });
y2cMemberSchema.index({ badgeNumber: 1 });
y2cMemberSchema.index({ membershipFeePaid: 1 });

// Virtual : adhésion active
y2cMemberSchema.virtual('isActive').get(function () {
  return this.status === 'actif' && this.membershipFeePaid;
});

// Génération numéro badge
y2cMemberSchema.methods.generateBadgeNumber = function () {
  const year = new Date().getFullYear();
  const random = Math.floor(1000 + Math.random() * 9000);
  this.badgeNumber = `Y2C-${year}-${random}`;
  this.badgeGeneratedAt = new Date();
  return this.badgeNumber;
};

const Y2CMember = mongoose.model('Y2CMember', y2cMemberSchema);
export default Y2CMember;