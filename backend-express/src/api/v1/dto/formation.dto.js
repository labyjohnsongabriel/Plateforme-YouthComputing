// src/api/v1/dto/formation.dto.js
class FormationDTO {
  /**
   * Transform formation for list response
   */
  static listResponse(formation) {
    return {
      id: formation._id,
      title: formation.title,
      slug: formation.slug,
      shortDescription: formation.shortDescription,
      duration: formation.duration,
      level: formation.level,
      category: formation.category,
      price: formation.price,
      image: formation.image?.url || null,
      isFeatured: formation.isFeatured,
      instructor: formation.instructor ? {
        id: formation.instructor._id,
        name: formation.instructor.name,
        role: formation.instructor.role,
      } : null,
      stats: {
        totalRegistrations: formation.stats?.totalRegistrations || 0,
        averageRating: formation.stats?.averageRating || 0,
      },
      createdAt: formation.createdAt,
    };
  }

  /**
   * Transform formation for detail response
   */
  static detailResponse(formation, sessions = []) {
    return {
      id: formation._id,
      title: formation.title,
      slug: formation.slug,
      description: formation.description,
      shortDescription: formation.shortDescription,
      objectives: formation.objectives || [],
      prerequisites: formation.prerequisites || [],
      duration: formation.duration,
      level: formation.level,
      category: formation.category,
      price: formation.price,
      image: formation.image,
      instructor: formation.instructor ? {
        id: formation.instructor._id,
        name: formation.instructor.name,
        role: formation.instructor.role,
        bio: formation.instructor.bio,
        photo: formation.instructor.photo?.url,
        email: formation.instructor.email,
      } : null,
      tags: formation.tags || [],
      maxParticipants: formation.maxParticipants,
      isPublished: formation.isPublished,
      isFeatured: formation.isFeatured,
      publishedAt: formation.publishedAt,
      stats: {
        totalRegistrations: formation.stats?.totalRegistrations || 0,
        totalSessions: formation.stats?.totalSessions || 0,
        averageRating: formation.stats?.averageRating || 0,
        completionRate: formation.stats?.completionRate || 0,
      },
      sessions: sessions.map(s => FormationDTO.sessionResponse(s)),
      createdBy: formation.createdBy ? {
        id: formation.createdBy._id,
        name: `${formation.createdBy.firstName} ${formation.createdBy.lastName}`,
        email: formation.createdBy.email,
      } : null,
      createdAt: formation.createdAt,
      updatedAt: formation.updatedAt,
    };
  }

  /**
   * Transform session for response
   */
  static sessionResponse(session) {
    return {
      id: session._id,
      startDate: session.startDate,
      endDate: session.endDate,
      location: session.location,
      maxParticipants: session.maxParticipants,
      currentParticipants: session.currentParticipants,
      availableSpots: session.availableSpots,
      isFull: session.isFull,
      status: session.status,
      instructor: session.instructor ? {
        id: session.instructor._id,
        name: session.instructor.name,
      } : null,
      notes: session.notes,
    };
  }

  /**
   * Transform formation for admin response
   */
  static adminResponse(formation) {
    return {
      ...FormationDTO.detailResponse(formation),
      createdBy: formation.createdBy,
      stats: formation.stats,
      seo: formation.seo,
    };
  }

  /**
   * Transform create/update request
   */
  static toDomain(data) {
    return {
      title: data.title,
      slug: data.slug,
      description: data.description,
      shortDescription: data.shortDescription,
      objectives: data.objectives,
      prerequisites: data.prerequisites,
      duration: data.duration,
      level: data.level,
      category: data.category,
      price: data.price,
      image: data.image,
      instructor: data.instructor,
      tags: data.tags,
      maxParticipants: data.maxParticipants,
      isPublished: data.isPublished || false,
      isFeatured: data.isFeatured || false,
      seo: data.seo,
      createdBy: data.createdBy,
    };
  }

  /**
   * Transform session create request
   */
  static sessionToDomain(data) {
    return {
      formation: data.formation,
      startDate: data.startDate,
      endDate: data.endDate,
      location: data.location,
      maxParticipants: data.maxParticipants,
      instructor: data.instructor,
      notes: data.notes,
    };
  }
}

export default FormationDTO;