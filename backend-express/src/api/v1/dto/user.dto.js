// src/api/v1/dto/user.dto.js
class UserDTO {
  /**
   * Transform user for list response
   */
  static listResponse(user) {
    return {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: `${user.firstName} ${user.lastName}`,
      email: user.email,
      role: user.role,
      avatar: user.avatar?.url || null,
      isActive: user.isActive,
      isEmailVerified: user.isEmailVerified,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
    };
  }

  /**
   * Transform user for detail response
   */
  static detailResponse(user) {
    return {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: `${user.firstName} ${user.lastName}`,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      isActive: user.isActive,
      isEmailVerified: user.isEmailVerified,
      preferences: user.preferences,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      lastLogin: user.lastLogin,
      lastActivity: user.lastActivity,
    };
  }

  /**
   * Transform user for admin response
   */
  static adminResponse(user) {
    return {
      ...UserDTO.detailResponse(user),
      activityLog: user.activityLog?.slice(0, 10) || [],
      refreshTokensCount: user.refreshTokens?.length || 0,
    };
  }

  /**
   * Transform update request to domain
   */
  static updateToDomain(data) {
    const update = {};
    
    if (data.firstName !== undefined) update.firstName = data.firstName;
    if (data.lastName !== undefined) update.lastName = data.lastName;
    if (data.avatar !== undefined) update.avatar = data.avatar;
    if (data.preferences !== undefined) update.preferences = data.preferences;
    if (data.role !== undefined) update.role = data.role;
    if (data.isActive !== undefined) update.isActive = data.isActive;
    
    return update;
  }

  /**
   * Transform user stats response
   */
  static statsResponse(stats) {
    return {
      total: stats.total,
      active: stats.active,
      inactive: stats.inactive,
      verified: stats.verified,
      byRole: stats.byRole.map(r => ({
        role: r._id,
        count: r.count,
      })),
      lastWeek: stats.lastWeek,
      growthRate: stats.lastWeek > 0 ? (stats.lastWeek / stats.total) * 100 : 0,
    };
  }

  /**
   * Transform activity log response
   */
  static activityLogResponse(logs) {
    return logs.map(log => ({
      action: log.action,
      ip: log.ip,
      userAgent: log.userAgent,
      timestamp: log.timestamp,
    }));
  }

  /**
   * Transform for profile update response
   */
  static profileUpdateResponse(user) {
    return {
      message: 'Profile updated successfully',
      user: UserDTO.detailResponse(user),
    };
  }
}

export default UserDTO;