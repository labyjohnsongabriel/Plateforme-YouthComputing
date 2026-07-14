// src/api/v1/repositories/article.repository.js
import { Article } from '../models/index.js';

class ArticleRepository {
  async findAll(filters = {}, options = {}) {
    const query = {};
    
    if (filters.isPublished !== undefined) query.isPublished = filters.isPublished;
    if (filters.category) query.category = filters.category;
    if (filters.isFeatured !== undefined) query.isFeatured = filters.isFeatured;
    if (filters.author) query.author = filters.author;
    if (filters.tag) query.tags = filters.tag;
    if (filters.search) {
      query.$text = { $search: filters.search };
    }
    
    const skip = (options.page - 1) * options.limit;
    const [data, total] = await Promise.all([
      Article.find(query)
        .populate('author', 'firstName lastName email avatar')
        .populate('relatedArticles', 'title slug featuredImage')
        .sort(options.sort || { publishedAt: -1 })
        .skip(skip)
        .limit(options.limit)
        .lean(),
      Article.countDocuments(query),
    ]);
    
    return { data, total };
  }

  async findById(id, populate = true) {
    let query = Article.findById(id);
    if (populate) {
      query = query
        .populate('author', 'firstName lastName email avatar bio')
        .populate('relatedArticles', 'title slug featuredImage publishedAt');
    }
    return query.lean();
  }

  async findBySlug(slug, populate = true) {
    let query = Article.findOne({ slug });
    if (populate) {
      query = query
        .populate('author', 'firstName lastName email avatar bio')
        .populate('relatedArticles', 'title slug featuredImage publishedAt');
    }
    return query.lean();
  }

  async create(articleData) {
    const article = new Article(articleData);
    await article.save();
    return article.toObject();
  }

  async update(id, updateData) {
    const article = await Article.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).populate('author', 'firstName lastName email avatar');
    return article;
  }

  async delete(id) {
    const result = await Article.findByIdAndDelete(id);
    return result;
  }

  async incrementViews(id) {
    return Article.findByIdAndUpdate(
      id,
      { $inc: { 'stats.views': 1 } },
      { new: true }
    );
  }

  async incrementShares(id) {
    return Article.findByIdAndUpdate(
      id,
      { $inc: { 'stats.shares': 1 } },
      { new: true }
    );
  }

  async incrementLikes(id) {
    return Article.findByIdAndUpdate(
      id,
      { $inc: { 'stats.likes': 1 } },
      { new: true }
    );
  }

  async publish(id) {
    return Article.findByIdAndUpdate(
      id,
      {
        $set: {
          isPublished: true,
          isDraft: false,
          publishedAt: new Date(),
        },
      },
      { new: true }
    );
  }

  async unpublish(id) {
    return Article.findByIdAndUpdate(
      id,
      { $set: { isPublished: false } },
      { new: true }
    );
  }

  async feature(id) {
    return Article.findByIdAndUpdate(
      id,
      { $set: { isFeatured: true } },
      { new: true }
    );
  }

  async unfeature(id) {
    return Article.findByIdAndUpdate(
      id,
      { $set: { isFeatured: false } },
      { new: true }
    );
  }

  async getFeatured(limit = 6) {
    return Article.find({ isFeatured: true, isPublished: true })
      .sort({ publishedAt: -1 })
      .limit(limit)
      .populate('author', 'firstName lastName')
      .lean();
  }

  async getLatest(limit = 10) {
    return Article.find({ isPublished: true })
      .sort({ publishedAt: -1 })
      .limit(limit)
      .populate('author', 'firstName lastName')
      .lean();
  }

  async getPopular(limit = 10) {
    return Article.find({ isPublished: true })
      .sort({ 'stats.views': -1 })
      .limit(limit)
      .lean();
  }

  async getCategories() {
    return Article.distinct('category', { isPublished: true });
  }

  async getTags() {
    const result = await Article.aggregate([
      { $match: { isPublished: true } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 },
    ]);
    return result;
  }

  async getStats() {
    const [
      total,
      published,
      featured,
      totalViews,
      totalShares,
      totalLikes,
      byCategory,
    ] = await Promise.all([
      Article.countDocuments(),
      Article.countDocuments({ isPublished: true }),
      Article.countDocuments({ isFeatured: true, isPublished: true }),
      Article.aggregate([
        { $match: { isPublished: true } },
        { $group: { _id: null, total: { $sum: '$stats.views' } } },
      ]),
      Article.aggregate([
        { $match: { isPublished: true } },
        { $group: { _id: null, total: { $sum: '$stats.shares' } } },
      ]),
      Article.aggregate([
        { $match: { isPublished: true } },
        { $group: { _id: null, total: { $sum: '$stats.likes' } } },
      ]),
      Article.aggregate([
        { $match: { isPublished: true } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
    ]);
    
    return {
      total,
      published,
      featured,
      totalViews: totalViews[0]?.total || 0,
      totalShares: totalShares[0]?.total || 0,
      totalLikes: totalLikes[0]?.total || 0,
      byCategory,
    };
  }

  async getByAuthor(authorId, options = {}) {
    const query = { author: authorId };
    if (options.onlyPublished) query.isPublished = true;
    
    const articles = await Article.find(query)
      .sort(options.sort || { createdAt: -1 })
      .limit(options.limit || 50)
      .lean();
    
    return articles;
  }

  async search(keyword, options = {}) {
    const query = {
      $text: { $search: keyword },
      isPublished: true,
    };
    
    const articles = await Article.find(query)
      .sort({ score: { $meta: 'textScore' } })
      .limit(options.limit || 20)
      .populate('author', 'firstName lastName')
      .lean();
    
    return articles;
  }

  async getRelated(articleId, tags, limit = 5) {
    const articles = await Article.find({
      _id: { $ne: articleId },
      isPublished: true,
      tags: { $in: tags },
    })
      .sort({ publishedAt: -1 })
      .limit(limit)
      .select('title slug featuredImage excerpt publishedAt')
      .lean();
    
    return articles;
  }
}

export default new ArticleRepository();