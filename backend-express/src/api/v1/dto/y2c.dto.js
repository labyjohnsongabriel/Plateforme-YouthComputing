// src/api/v1/dto/y2c.dto.js
class Y2CDTO {
  /**
   * Transform member for list response
   */
  static listResponse(member) {
    return {
      id: member._id,
      name: member.name,
      email: member.email,
      phone: member.phone,
      studentId: member.studentId,
      institution: member.institution,
      status: member.status,
      membershipFeePaid: member.membershipFeePaid,
      badgeNumber: member.badgeNumber,
      joinedAt: member.joinedAt,
      expiresAt: member.expiresAt,
      isActive: member.isActive,
    };
  }

  /**
   * Transform member for detail response
   */
  static detailResponse(member) {
    return {
      id: member._id,
      name: member.name,
      email: member.email,
      phone: member.phone,
      studentId: member.studentId,
      institution: member.institution,
      field: member.field,
      status: member.status,
      membershipFeePaid: member.membershipFeePaid,
      membershipFeeAmount: member.membershipFeeAmount,
      membershipFeeDate: member.membershipFeeDate,
      badgeNumber: member.badgeNumber,
      badgeGeneratedAt: member.badgeGeneratedAt,
      joinedAt: member.joinedAt,
      expiresAt: member.expiresAt,
      renewedAt: member.renewedAt,
      activities: member.activities || [],
      skills: member.skills || [],
      bio: member.bio,
      avatar: member.avatar?.url || null,
      socialLinks: member.socialLinks,
      validatedBy: member.validatedBy,
      validatedAt: member.validatedAt,
      notes: member.notes,
      createdAt: member.createdAt,
      updatedAt: member.updatedAt,
    };
  }

  /**
   * Transform member for admin response
   */
  static adminResponse(member) {
    return {
      ...Y2CDTO.detailResponse(member),
      notes: member.notes,
      validatedBy: member.validatedBy,
      validatedAt: member.validatedAt,
    };
  }

  /**
   * Transform create request to domain
   */
  static toDomain(data) {
    return {
      name: data.name,
      email: data.email,
      phone: data.phone,
      studentId: data.studentId,
      institution: data.institution,
      field: data.field,
      skills: data.skills || [],
      bio: data.bio,
      socialLinks: data.socialLinks,
      status: 'en_attente',
      membershipFeePaid: false,
    };
  }

  /**
   * Transform update request to domain
   */
  static updateToDomain(data) {
    const update = {};
    
    if (data.name !== undefined) update.name = data.name;
    if (data.email !== undefined) update.email = data.email;
    if (data.phone !== undefined) update.phone = data.phone;
    if (data.studentId !== undefined) update.studentId = data.studentId;
    if (data.institution !== undefined) update.institution = data.institution;
    if (data.field !== undefined) update.field = data.field;
    if (data.status !== undefined) update.status = data.status;
    if (data.skills !== undefined) update.skills = data.skills;
    if (data.bio !== undefined) update.bio = data.bio;
    if (data.avatar !== undefined) update.avatar = data.avatar;
    if (data.socialLinks !== undefined) update.socialLinks = data.socialLinks;
    if (data.notes !== undefined) update.notes = data.notes;
    
    return update;
  }

  /**
   * Transform stats response
   */
  static statsResponse(stats) {
    return {
      total: stats.total,
      active: stats.active,
      pending: stats.pending,
      inactive: stats.inactive,
      paid: stats.paid,
      totalCollected: stats.totalCollected,
      byStatus: stats.byStatus?.map(s => ({
        status: s._id,
        count: s.count,
      })) || [],
      byInstitution: stats.byInstitution?.map(i => ({
        institution: i._id,
        count: i.count,
      })) || [],
    };
  }

  /**
   * Transform badge response
   */
  static badgeResponse(member) {
    return {
      badgeNumber: member.badgeNumber,
      name: member.name,
      email: member.email,
      memberSince: member.joinedAt,
      validUntil: member.expiresAt,
      isActive: member.isActive,
      qrCodeData: {
        badgeNumber: member.badgeNumber,
        name: member.name,
        email: member.email,
      },
    };
  }

  /**
   * Transform registration response
   */
  static registrationResponse(member) {
    return {
      message: 'Membership registration submitted successfully',
      memberId: member._id,
      status: member.status,
      nextSteps: [
        'Wait for validation from admin',
        'Pay membership fee of 25,000 Ar',
        'Receive your digital badge',
      ],
    };
  }

  /**
   * Transform payment response
   */
  static paymentResponse(member, paymentInfo) {
    return {
      message: 'Payment recorded successfully',
      memberId: member._id,
      badgeNumber: member.badgeNumber,
      amount: member.membershipFeeAmount,
      paidAt: member.membershipFeeDate,
      validUntil: member.expiresAt,
      transactionId: paymentInfo.transactionId,
    };
  }
}

export default Y2CDTO;