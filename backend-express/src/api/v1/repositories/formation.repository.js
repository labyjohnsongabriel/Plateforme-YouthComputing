// src/api/v1/repositories/formation.repository.js
import { Formation, FormationSession, Registration } from '../models/index.js';

class FormationRepository {
  async findAll(filters = {}, options = {}) {
    const query = {};
    
    if (filters.isPublished !== undefined) query.isPublished = filters.isPublished;
    if (filters.category) query.category = filters.category;
    if (filters.level) query.level = filters.level;
    if (filters.isFeatured !== undefined) query.isFeatured = filters.isFeatured;
    if (filters.isFree !== undefined) query['price.isFree'] = filters.isFree;
    if (filters.search) {
      query.$text = { $search: filters.search };
    }
    
    const skip = (options.page - 1) * options.limit;
    const [data, total] = await Promise.all([
      Formation.find(query)
        .populate('instructor', 'name role photo')
        .populate('createdBy', 'firstName lastName')
        .sort(options.sort || { createdAt: -1 })
        .skip(skip)
        .limit(options.limit)
        .lean(),
      Formation.countDocuments(query),
    ]);
    
    return { data, total };
  }

  async findById(id, populate = true) {
    let query = Formation.findById(id);
    if (populate) {
      query = query
        .populate('instructor', 'name role photo bio')
        .populate('createdBy', 'firstName lastName email');
    }
    return query.lean();
  }

  async findBySlug(slug, populate = true) {
    let query = Formation.findOne({ slug });
    if (populate) {
      query = query
        .populate('instructor', 'name role photo bio')
        .populate('createdBy', 'firstName lastName email');
    }
    return query.lean();
  }

  async create(formationData) {
    const formation = new Formation(formationData);
    await formation.save();
    return formation.toObject();
  }

  async update(id, updateData) {
    const formation = await Formation.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).populate('instructor', 'name role photo');
    return formation;
  }

  async delete(id) {
    const result = await Formation.findByIdAndDelete(id);
    return result;
  }

  async incrementStats(id, field, increment = 1) {
    return Formation.findByIdAndUpdate(
      id,
      { $inc: { [`stats.${field}`]: increment } },
      { new: true }
    );
  }

  async updateRating(id, newRating) {
    const formation = await Formation.findById(id);
    if (formation) {
      const totalRatings = formation.stats.averageRating * formation.stats.totalRegistrations;
      formation.stats.totalRegistrations += 1;
      formation.stats.averageRating = (totalRatings + newRating) / formation.stats.totalRegistrations;
      await formation.save();
    }
    return formation;
  }

  async getFeatured(limit = 6) {
    return Formation.find({ isFeatured: true, isPublished: true })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('instructor', 'name')
      .lean();
  }

  async getPopular(limit = 10) {
    return Formation.find({ isPublished: true })
      .sort({ 'stats.totalRegistrations': -1 })
      .limit(limit)
      .lean();
  }

  async getCategories() {
    return Formation.distinct('category', { isPublished: true });
  }

  async getLevels() {
    return Formation.distinct('level', { isPublished: true });
  }

  async getStats() {
    const [
      total,
      published,
      featured,
      free,
      paid,
      totalRegistrations,
      avgRating,
    ] = await Promise.all([
      Formation.countDocuments(),
      Formation.countDocuments({ isPublished: true }),
      Formation.countDocuments({ isFeatured: true, isPublished: true }),
      Formation.countDocuments({ 'price.isFree': true, isPublished: true }),
      Formation.countDocuments({ 'price.isFree': false, isPublished: true }),
      Formation.aggregate([
        { $match: { isPublished: true } },
        { $group: { _id: null, total: { $sum: '$stats.totalRegistrations' } } },
      ]),
      Formation.aggregate([
        { $match: { isPublished: true } },
        { $group: { _id: null, avg: { $avg: '$stats.averageRating' } } },
      ]),
    ]);
    
    return {
      total,
      published,
      featured,
      free,
      paid,
      totalRegistrations: totalRegistrations[0]?.total || 0,
      avgRating: avgRating[0]?.avg || 0,
    };
  }

  async search(keyword, options = {}) {
    const query = {
      $text: { $search: keyword },
      isPublished: true,
    };
    
    const formations = await Formation.find(query)
      .sort({ score: { $meta: 'textScore' } })
      .limit(options.limit || 20)
      .lean();
    
    return formations;
  }

  async findByCategory(category, options = {}) {
    const query = { category, isPublished: true };
    const limit = options.limit || 50;
    
    const formations = await Formation.find(query)
      .sort(options.sort || { createdAt: -1 })
      .limit(limit)
      .lean();
    
    return formations;
  }
}

export default new FormationRepository();