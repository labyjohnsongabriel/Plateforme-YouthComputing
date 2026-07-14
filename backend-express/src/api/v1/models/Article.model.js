// src/api/v1/models/Article.model.js
import mongoose from 'mongoose';

const articleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Le titre est requis'],
      trim: true,
      maxlength: [200, 'Le titre ne peut pas dépasser 200 caractères'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    content: {
      type: String,
      required: [true, 'Le contenu est requis'],
    },
    excerpt: {
      type: String,
      maxlength: [500, "L'extrait ne peut pas dépasser 500 caractères"],
    },
    featuredImage: {
      url: String,
      publicId: String,
      caption: String,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'actualite',
        'evenement',
        'ressource',
        'tutoriel',
        'annonce',
        'formation',
        'communaute',
        'autre',
      ],
    },
    tags: [{ type: String, lowercase: true, trim: true }],
    isPublished: {
      type: Boolean,
      default: false,
    },
    publishedAt: Date,
    isDraft: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    readTime: Number, // en minutes
    stats: {
      views: { type: Number, default: 0 },
      shares: { type: Number, default: 0 },
      likes: { type: Number, default: 0 },
    },
    seo: {
      metaTitle: String,
      metaDescription: String,
      keywords: [String],
    },
    socialShareImage: {
      url: String,
      publicId: String,
    },
    relatedArticles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Article' }],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

// Index
articleSchema.index({ slug: 1 }, { unique: true });
articleSchema.index({ isPublished: 1 });
articleSchema.index({ category: 1 });
articleSchema.index({ publishedAt: -1 });
articleSchema.index({ isFeatured: 1 });
articleSchema.index({ title: 'text', content: 'text', tags: 'text' });

// Pre-save
articleSchema.pre('save', function (next) {
  if (this.isModified('isPublished') && this.isPublished && !this.publishedAt) {
    this.publishedAt = new Date();
    this.isDraft = false;
  }

  // Calcul du temps de lecture (200 mots/minute)
  if (this.isModified('content') && this.content) {
    const wordCount = this.content.trim().split(/\s+/).length;
    this.readTime = Math.ceil(wordCount / 200);
  }

  next();
});

const Article = mongoose.model('Article', articleSchema);
export default Article;