// src/api/v1/repositories/project.repository.js
import { Project } from '../models/index.js';

class ProjectRepository {
  async findAll(filters = {}, options = {}) {
    const query = {};
    
    if (filters.isPublished !== undefined) query.isPublished = filters.isPublished;
    if (filters.category) query.category = filters.category;
    if (filters.year) query.year = filters.year;
    if (filters.status) query.status = filters.status;
    if (filters.isFeatured !== undefined) query.isFeatured = filters.isFeatured;
    if (filters.technology) query.technologies = filters.technology;
    if (filters.search) {
      query.$text = { $search: filters.search };
    }
    
    const skip = (options.page - 1) * options.limit;
    const [data, total] = await Promise.all([
      Project.find(query)
        .populate('teamMembers', 'name role photo')
        .populate('createdBy', 'firstName lastName')
        .sort(options.sort || { year: -1, createdAt: -1 })
        .skip(skip)
        .limit(options.limit)
        .lean(),
      Project.countDocuments(query),
    ]);
    
    return { data, total };
  }

  async findById(id, populate = true) {
    let query = Project.findById(id);
    if (populate) {
      query = query
        .populate('teamMembers', 'name role photo linkedin github')
        .populate('createdBy', 'firstName lastName email');
    }
    return query.lean();
  }

  async findBySlug(slug, populate = true) {
    let query = Project.findOne({ slug });
    if (populate) {
      query = query
        .populate('teamMembers', 'name role photo linkedin github')
        .populate('createdBy', 'firstName lastName email');
    }
    return query.lean();
  }

  async create(projectData) {
    const project = new Project(projectData);
    await project.save();
    return project.toObject();
  }

  async update(id, updateData) {
    const project = await Project.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).populate('teamMembers', 'name role photo');
    return project;
  }

  async delete(id) {
    const result = await Project.findByIdAndDelete(id);
    return result;
  }

  async publish(id) {
    return Project.findByIdAndUpdate(
      id,
      { $set: { isPublished: true } },
      { new: true }
    );
  }

  async unpublish(id) {
    return Project.findByIdAndUpdate(
      id,
      { $set: { isPublished: false } },
      { new: true }
    );
  }

  async feature(id) {
    return Project.findByIdAndUpdate(
      id,
      { $set: { isFeatured: true } },
      { new: true }
    );
  }

  async unfeature(id) {
    return Project.findByIdAndUpdate(
      id,
      { $set: { isFeatured: false } },
      { new: true }
    );
  }

  async getFeatured(limit = 6) {
    return Project.find({ isFeatured: true, isPublished: true })
      .sort({ year: -1 })
      .limit(limit)
      .populate('teamMembers', 'name')
      .lean();
  }

  async getLatest(limit = 10) {
    return Project.find({ isPublished: true })
      .sort({ year: -1, createdAt: -1 })
      .limit(limit)
      .lean();
  }

  async getCategories() {
    return Project.distinct('category', { isPublished: true });
  }

  async getYears() {
    const years = await Project.distinct('year', { isPublished: true });
    return years.sort((a, b) => b - a);
  }

  async getTechnologies() {
    const result = await Project.aggregate([
      { $match: { isPublished: true } },
      { $unwind: '$technologies' },
      { $group: { _id: '$technologies', count: { $sum: 1 } } },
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
      byCategory,
      byYear,
      totalImpact,
    ] = await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ isPublished: true }),
      Project.countDocuments({ isFeatured: true, isPublished: true }),
      Project.aggregate([
        { $match: { isPublished: true } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
      Project.aggregate([
        { $match: { isPublished: true } },
        { $group: { _id: '$year', count: { $sum: 1 } } },
        { $sort: { _id: -1 } },
      ]),
      Project.aggregate([
        { $match: { isPublished: true, 'impact.beneficiaries': { $exists: true } } },
        { $group: { _id: null, total: { $sum: '$impact.beneficiaries' } } },
      ]),
    ]);
    
    return {
      total,
      published,
      featured,
      byCategory,
      byYear,
      totalBeneficiaries: totalImpact[0]?.total || 0,
    };
  }

  async getByCategory(category, options = {}) {
    const query = { category, isPublished: true };
    const projects = await Project.find(query)
      .sort(options.sort || { year: -1 })
      .limit(options.limit || 50)
      .populate('teamMembers', 'name')
      .lean();
    
    return projects;
  }

  async getByYear(year, options = {}) {
    const query = { year, isPublished: true };
    const projects = await Project.find(query)
      .sort({ createdAt: -1 })
      .limit(options.limit || 50)
      .lean();
    
    return projects;
  }

  async search(keyword, options = {}) {
    const query = {
      $text: { $search: keyword },
      isPublished: true,
    };
    
    const projects = await Project.find(query)
      .sort({ score: { $meta: 'textScore' } })
      .limit(options.limit || 20)
      .populate('teamMembers', 'name')
      .lean();
    
    return projects;
  }

  async getByTechnology(technology, options = {}) {
    const query = { technologies: technology, isPublished: true };
    const projects = await Project.find(query)
      .sort({ year: -1 })
      .limit(options.limit || 50)
      .lean();
    
    return projects;
  }
}

export default new ProjectRepository();