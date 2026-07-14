// src/api/v1/models/ContactMessage.model.js
import mongoose from 'mongoose';

const contactMessageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Le nom est requis'],
      trim: true,
      maxlength: [100, 'Le nom ne peut pas dépasser 100 caractères'],
    },
    email: {
      type: String,
      required: [true, "L'email est requis"],
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    subject: {
      type: String,
      required: [true, 'Le sujet est requis'],
      trim: true,
      maxlength: [200, 'Le sujet ne peut pas dépasser 200 caractères'],
    },
    message: {
      type: String,
      required: [true, 'Le message est requis'],
      maxlength: [2000, 'Le message ne peut pas dépasser 2000 caractères'],
    },
    category: {
      type: String,
      enum: ['general', 'formation', 'partenariat', 'presse', 'technique', 'autre'],
      default: 'general',
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: Date,
    readBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isReplied: {
      type: Boolean,
      default: false,
    },
    repliedAt: Date,
    repliedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    replyMessage: String,
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'low',
    },
    ipAddress: String,
    userAgent: String,
  },
  { timestamps: true }
);

contactMessageSchema.index({ isRead: 1 });
contactMessageSchema.index({ isReplied: 1 });
contactMessageSchema.index({ createdAt: -1 });
contactMessageSchema.index({ email: 1 });

const ContactMessage = mongoose.model('ContactMessage', contactMessageSchema);
export default ContactMessage;