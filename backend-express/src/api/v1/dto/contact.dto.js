// src/api/v1/dto/contact.dto.js
class ContactDTO {
  /**
   * Transform message for list response
   */
  static listResponse(message) {
    return {
      id: message._id,
      name: message.name,
      email: message.email,
      subject: message.subject,
      category: message.category,
      priority: message.priority,
      isRead: message.isRead,
      isReplied: message.isReplied,
      createdAt: message.createdAt,
    };
  }

  /**
   * Transform message for detail response
   */
  static detailResponse(message) {
    return {
      id: message._id,
      name: message.name,
      email: message.email,
      phone: message.phone,
      subject: message.subject,
      message: message.message,
      category: message.category,
      priority: message.priority,
      isRead: message.isRead,
      readAt: message.readAt,
      readBy: message.readBy ? {
        id: message.readBy._id,
        name: `${message.readBy.firstName} ${message.readBy.lastName}`,
        email: message.readBy.email,
      } : null,
      isReplied: message.isReplied,
      repliedAt: message.repliedAt,
      repliedBy: message.repliedBy ? {
        id: message.repliedBy._id,
        name: `${message.repliedBy.firstName} ${message.repliedBy.lastName}`,
      } : null,
      replyMessage: message.replyMessage,
      ipAddress: message.ipAddress,
      userAgent: message.userAgent,
      createdAt: message.createdAt,
    };
  }

  /**
   * Transform create request to domain
   */
  static toDomain(data, ip, userAgent) {
    return {
      name: data.name,
      email: data.email,
      phone: data.phone,
      subject: data.subject,
      message: data.message,
      category: data.category || 'general',
      priority: 'low',
      ipAddress: ip,
      userAgent: userAgent,
      isRead: false,
      isReplied: false,
    };
  }

  /**
   * Transform reply request
   */
  static replyToDomain(data, userId) {
    return {
      replyMessage: data.replyMessage,
      isReplied: true,
      repliedAt: new Date(),
      repliedBy: userId,
    };
  }

  /**
   * Transform stats response
   */
  static statsResponse(stats) {
    return {
      total: stats.total,
      unread: stats.unread,
      unreplied: stats.unreplied,
      read: stats.total - stats.unread,
      replied: stats.total - stats.unreplied,
      byCategory: stats.byCategory?.map(c => ({
        category: c._id,
        count: c.count,
      })) || [],
      today: stats.today,
      responseRate: stats.total > 0 ? ((stats.total - stats.unreplied) / stats.total) * 100 : 0,
    };
  }

  /**
   * Transform send response
   */
  static sendResponse() {
    return {
      message: 'Message sent successfully. We will get back to you soon.',
      reference: `MSG-${Date.now()}`,
      estimatedResponseTime: '24-48 hours',
    };
  }

  /**
   * Transform reply response
   */
  static replyResponse(message) {
    return {
      message: 'Reply sent successfully',
      to: message.email,
      subject: `Re: ${message.subject}`,
      sentAt: new Date().toISOString(),
    };
  }
}

export default ContactDTO;