// src/api/v1/models/Event.model.js
import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Le titre est requis'],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true
    },
    description: {
      type: String,
      required: [true, 'La description est requise'],
    },
    eventType: {
      type: String,
      enum: ['formation', 'conference', 'atelier', 'hackathon', 'meetup', 'y2c_activity', 'autre'],
      required: [true, 'Le type d\'événement est requis'],
    },
    startDatetime: {
      type: Date,
      required: [true, 'La date de début est requise'],
    },
    endDatetime: {
      type: Date,
      required: [true, 'La date de fin est requise'],
    },
    location: {
      type: {
        type: String,
        enum: ['physique', 'en_ligne', 'hybride'],
        default: 'physique'
      },
      address: { type: String, default: '' },
      city: { type: String, default: '' },
      onlineLink: { type: String, default: '' },
    },
    maxAttendees: {
      type: Number,
      default: null
    },
    currentAttendees: {
      type: Number,
      default: 0
    },
    isPaid: {
      type: Boolean,
      default: false
    },
    price: {
      amount: { type: Number, default: 0 },
      currency: { type: String, default: 'MGA' }
    },
    image: {
      url: String,
      publicId: String
    },
    isPublished: {
      type: Boolean,
      default: false
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    registrationDeadline: Date,
    tags: [String],
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    speakers: [{
      name: String,
      bio: String,
      photo: String
    }],
    agenda: [{
      time: String,
      title: String,
      description: String,
      speaker: String
    }]
  },
  { 
    timestamps: true, 
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtuals
eventSchema.virtual('isUpcoming').get(function () {
  return this.startDatetime > new Date();
});

eventSchema.virtual('isPast').get(function () {
  return this.endDatetime < new Date();
});

eventSchema.virtual('availableSpots').get(function () {
  if (!this.maxAttendees) return null;
  return Math.max(0, this.maxAttendees - this.currentAttendees);
});

// Index
eventSchema.index({ startDatetime: 1 });
eventSchema.index({ eventType: 1 });
eventSchema.index({ isPublished: 1 });
eventSchema.index({ slug: 1 });

const Event = mongoose.model('Event', eventSchema);
export default Event;