// src/api/v1/models/FormationSession.model.js
import mongoose from 'mongoose';

const formationSessionSchema = new mongoose.Schema(
  {
    formation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Formation',
      required: true,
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
      type: { type: String, enum: ['physique', 'en_ligne', 'hybride'], default: 'physique' },
      address: String,
      city: String,
      onlineLink: String,
      platform: String,
    },
    maxParticipants: {
      type: Number,
      required: true,
    },
    currentParticipants: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['planifiee', 'en_cours', 'terminee', 'annulee', 'complete'],
      default: 'planifiee',
    },
    notes: String,
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TeamMember',
    },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

formationSessionSchema.virtual('availableSpots').get(function () {
  return Math.max(0, this.maxParticipants - this.currentParticipants);
});

formationSessionSchema.virtual('isFull').get(function () {
  return this.currentParticipants >= this.maxParticipants;
});

formationSessionSchema.index({ formation: 1 });
formationSessionSchema.index({ startDate: 1 });
formationSessionSchema.index({ status: 1 });

const FormationSession = mongoose.model('FormationSession', formationSessionSchema);
export default FormationSession;