// src/api/v1/dto/auth.dto.js
class AuthDTO {
  /**
   * Transform user data for registration response
   */
  static registerResponse(user) {
    return {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
      createdAt: user.createdAt,
      message: 'Registration successful. Please verify your email.',
    };
  }

  /**
   * Transform user data for login response
   */
  static loginResponse(user, accessToken, refreshToken) {
    return {
      user: {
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
      },
      tokens: {
        accessToken,
        refreshToken,
        expiresIn: '15m',
      },
    };
  }

  /**
   * Transform user data for token refresh response
   */
  static refreshTokenResponse(accessToken, refreshToken) {
    return {
      accessToken,
      refreshToken,
      expiresIn: '15m',
    };
  }

  /**
   * Transform user data for profile response
   */
  static profileResponse(user) {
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
      preferences: user.preferences,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      lastLogin: user.lastLogin,
      lastActivity: user.lastActivity,
    };
  }

  /**
   * Transform user data for public profile
   */
  static publicProfileResponse(user) {
    return {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: `${user.firstName} ${user.lastName}`,
      role: user.role,
      avatar: user.avatar?.url || null,
      createdAt: user.createdAt,
    };
  }

  /**
   * Transform verification response
   */
  static verificationResponse(message) {
    return {
      message: message || 'Email verified successfully',
      redirectUrl: '/login',
    };
  }

  /**
   * Transform password reset response
   */
  static passwordResetResponse(message) {
    return {
      message: message || 'Password reset email sent',
      expiresIn: '1 hour',
    };
  }
}

export default AuthDTO;