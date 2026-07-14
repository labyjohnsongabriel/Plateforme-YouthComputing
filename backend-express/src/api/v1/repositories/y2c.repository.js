// src/api/v1/repositories/y2c.repository.js
import { Y2CMember } from '../models/index.js';

class Y2CRepository {
  async findAll(filters = {}, options = {}) {
    const query = {};
    
    if (filters.status) query.status = filters.status;
    if (filters.membershipFeePaid !== undefined) query.membershipFeePaid = filters.membershipFeePaid;
    if (filters.institution) query.institution = filters.institution;
    if (filters.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: 'i' } },
        { email: { $regex: filters.search, $options: 'i' } },
        { studentId: { $regex: filters.search, $options: 'i' } },
      ];
    }
    
    const skip = (options.page - 1) * options.limit;
    const [data, total] = await Promise.all([
      Y2CMember.find(query)
        .sort(options.sort || { joinedAt: -1 })
        .skip(skip)
        .limit(options.limit)
        .lean(),
      Y2CMember.countDocuments(query),
    ]);
    
    return { data, total };
  }

  async findById(id) {
    return Y2CMember.findById(id).lean();
  }

  async findByEmail(email) {
    return Y2CMember.findOne({ email: email.toLowerCase() }).lean();
  }

  async findByBadgeNumber(badgeNumber) {
    return Y2CMember.findOne({ badgeNumber }).lean();
  }

  async create(memberData) {
    const member = new Y2CMember(memberData);
    await member.save();
    return member.toObject();
  }

  async update(id, updateData) {
    const member = await Y2CMember.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );
    return member;
  }

  async delete(id) {
    const result = await Y2CMember.findByIdAndDelete(id);
    return result;
  }

  async validateMember(id, validatedBy) {
    const member = await Y2CMember.findById(id);
    if (member) {
      member.status = 'actif';
      member.validatedBy = validatedBy;
      member.validatedAt = new Date();
      member.generateBadgeNumber();
      await member.save();
    }
    return member;
  }

  async recordPayment(id) {
    return Y2CMember.findByIdAndUpdate(
      id,
      {
        $set: {
          membershipFeePaid: true,
          membershipFeeDate: new Date(),
          expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        },
      },
      { new: true }
    );
  }

  async renewMembership(id) {
    return Y2CMember.findByIdAndUpdate(
      id,
      {
        $set: {
          renewedAt: new Date(),
          expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          status: 'actif',
        },
      },
      { new: true }
    );
  }

  async addActivity(id, activity) {
    return Y2CMember.findByIdAndUpdate(
      id,
      { $push: { activities: activity } },
      { new: true }
    );
  }

  async getStats() {
    const [
      total,
      active,
      pending,
      inactive,
      paid,
      totalCollected,
      byInstitution,
    ] = await Promise.all([
      Y2CMember.countDocuments(),
      Y2CMember.countDocuments({ status: 'actif', membershipFeePaid: true }),
      Y2CMember.countDocuments({ status: 'en_attente' }),
      Y2CMember.countDocuments({ status: 'inactif' }),
      Y2CMember.countDocuments({ membershipFeePaid: true }),
      Y2CMember.aggregate([
        { $match: { membershipFeePaid: true } },
        { $group: { _id: null, total: { $sum: '$membershipFeeAmount' } } },
      ]),
      Y2CMember.aggregate([
        { $match: { institution: { $exists: true, $ne: null, $ne: '' } } },
        { $group: { _id: '$institution', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
    ]);
    
    return {
      total,
      active,
      pending,
      inactive,
      paid,
      totalCollected: totalCollected[0]?.total || 0,
      byInstitution,
    };
  }

  async getMonthlyGrowth(year) {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);
    
    const growth = await Y2CMember.aggregate([
      {
        $match: {
          joinedAt: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: { $month: '$joinedAt' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);
    
    return growth;
  }

  async getExpiringSoon(days = 30) {
    const expiryDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    
    return Y2CMember.find({
      membershipFeePaid: true,
      expiresAt: { $lte: expiryDate, $gte: new Date() },
    }).lean();
  }

  async getExpired() {
    return Y2CMember.find({
      membershipFeePaid: true,
      expiresAt: { $lt: new Date() },
    }).lean();
  }

  async search(keyword, options = {}) {
    const query = {
      $or: [
        { name: { $regex: keyword, $options: 'i' } },
        { email: { $regex: keyword, $options: 'i' } },
        { studentId: { $regex: keyword, $options: 'i' } },
        { badgeNumber: { $regex: keyword, $options: 'i' } },
      ],
    };
    
    const members = await Y2CMember.find(query)
      .limit(options.limit || 20)
      .lean();
    
    return members;
  }

  async getByInstitution(institution, options = {}) {
    const query = { institution };
    const members = await Y2CMember.find(query)
      .sort({ joinedAt: -1 })
      .limit(options.limit || 50)
      .lean();
    
    return members;
  }

  async getActivityStats() {
    const stats = await Y2CMember.aggregate([
      { $unwind: '$activities' },
      {
        $group: {
          _id: '$activities.name',
          count: { $sum: 1 },
        },
      },
    ]);
    
    return stats;
  }
}

export default new Y2CRepository();