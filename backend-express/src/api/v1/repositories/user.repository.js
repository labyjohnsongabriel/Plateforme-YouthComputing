// src/api/v1/repositories/user.repository.js
import { User } from '../models/index.js';

class UserRepository {
  async findAll(filters = {}, options = {}) {
    const query = {};
    
    if (filters.role) query.role = filters.role;
    if (filters.isActive !== undefined) query.isActive = filters.isActive;
    if (filters.isEmailVerified !== undefined) query.isEmailVerified = filters.isEmailVerified;
    if (filters.search) {
      query.$or = [
        { firstName: { $regex: filters.search, $options: 'i' } },
        { lastName: { $regex: filters.search, $options: 'i' } },
        { email: { $regex: filters.search, $options: 'i' } },
      ];
    }
    
    const skip = (options.page - 1) * options.limit;
    const [data, total] = await Promise.all([
      User.find(query)
        .select('-passwordHash -refreshTokens -emailVerificationToken -passwordResetToken')
        .sort(options.sort || { createdAt: -1 })
        .skip(skip)
        .limit(options.limit)
        .lean(),
      User.countDocuments(query),
    ]);
    
    return { data, total };
  }

  async findById(id, includeSensitive = false) {
    let query = User.findById(id);
    if (!includeSensitive) {
      query = query.select('-passwordHash -refreshTokens -emailVerificationToken -passwordResetToken');
    }
    return query.lean();
  }

  async findByEmail(email, includeSensitive = false) {
    let query = User.findOne({ email: email.toLowerCase() });
    if (includeSensitive) {
      query = query.select('+passwordHash +refreshTokens +emailVerificationToken +passwordResetToken +loginAttempts +lockUntil');
    }
    return query.lean();
  }

  async create(userData) {
    const user = new User(userData);
    await user.save();
    return user.toObject();
  }

  async update(id, updateData) {
    const user = await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-passwordHash -refreshTokens -emailVerificationToken -passwordResetToken');
    return user;
  }

  async delete(id) {
    const result = await User.findByIdAndDelete(id);
    return result;
  }

  async updateLastLogin(id) {
    return User.findByIdAndUpdate(id, { lastLogin: new Date() });
  }

  async updateLastActivity(id) {
    return User.findByIdAndUpdate(id, { lastActivity: new Date() });
  }

  async addActivityLog(id, activity) {
    return User.findByIdAndUpdate(
      id,
      { $push: { activityLog: activity } },
      { new: true }
    );
  }

  async incrementLoginAttempts(id) {
    return User.findByIdAndUpdate(
      id,
      { $inc: { loginAttempts: 1 } },
      { new: true }
    );
  }

  async resetLoginAttempts(id) {
    return User.findByIdAndUpdate(
      id,
      { $set: { loginAttempts: 0 }, $unset: { lockUntil: 1 } },
      { new: true }
    );
  }

  async lockAccount(id, lockDuration = 2 * 60 * 60 * 1000) {
    return User.findByIdAndUpdate(
      id,
      { lockUntil: new Date(Date.now() + lockDuration) },
      { new: true }
    );
  }

  async addRefreshToken(id, refreshToken, maxSessions = 5) {
    const user = await User.findById(id);
    if (user) {
      user.refreshTokens = [refreshToken, ...user.refreshTokens].slice(0, maxSessions);
      await user.save();
    }
    return user;
  }

  async removeRefreshToken(id, refreshToken) {
    const user = await User.findById(id);
    if (user) {
      user.refreshTokens = user.refreshTokens.filter(t => t !== refreshToken);
      await user.save();
    }
    return user;
  }

  async clearRefreshTokens(id) {
    return User.findByIdAndUpdate(id, { $set: { refreshTokens: [] } });
  }

  async getStats() {
    const [
      total,
      active,
      inactive,
      verified,
      byRole,
      lastWeek,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: false }),
      User.countDocuments({ isEmailVerified: true }),
      User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } },
      ]),
      User.countDocuments({
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      }),
    ]);
    
    return { total, active, inactive, verified, byRole, lastWeek };
  }

  async findByRole(role, options = {}) {
    const query = { role };
    if (options.isActive !== undefined) query.isActive = options.isActive;
    
    const users = await User.find(query)
      .select('-passwordHash -refreshTokens')
      .sort(options.sort || { createdAt: -1 })
      .limit(options.limit || 50)
      .lean();
    
    return users;
  }

  async search(keyword, options = {}) {
    const query = {
      $or: [
        { firstName: { $regex: keyword, $options: 'i' } },
        { lastName: { $regex: keyword, $options: 'i' } },
        { email: { $regex: keyword, $options: 'i' } },
      ],
    };
    
    const users = await User.find(query)
      .select('-passwordHash -refreshTokens')
      .limit(options.limit || 20)
      .lean();
    
    return users;
  }

  async getActiveUsersCount() {
    return User.countDocuments({ isActive: true, isEmailVerified: true });
  }

  async getAdmins() {
    return User.find({ role: { $in: ['admin', 'super_admin'] }, isActive: true })
      .select('firstName lastName email')
      .lean();
  }
}

export default new UserRepository();