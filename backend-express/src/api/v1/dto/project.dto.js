// src/api/v1/dto/project.dto.js
class ProjectDTO {
  /**
   * Transform project for list response
   */
  static listResponse(project) {
    return {
      id: project._id,
      title: project.title,
      slug: project.slug,
      shortDescription: project.shortDescription,
      mainImage: project.images?.find(img => img.isMain)?.url || project.images?.[0]?.url || null,
      category: project.category,
      year: project.year,
      status: project.status,
      technologies: project.technologies?.slice(0, 5) || [],
      isFeatured: project.isFeatured,
      teamMembersCount: project.teamMembers?.length || 0,
      createdAt: project.createdAt,
    };
  }

  /**
   * Transform project for detail response
   */
  static detailResponse(project) {
    return {
      id: project._id,
      title: project.title,
      slug: project.slug,
      description: project.description,
      shortDescription: project.shortDescription,
      objectives: project.objectives || [],
      impact: project.impact,
      technologies: project.technologies || [],
      images: project.images || [],
      year: project.year,
      category: project.category,
      status: project.status,
      isPublished: project.isPublished,
      isFeatured: project.isFeatured,
      partners: project.partners || [],
      teamMembers: project.teamMembers?.map(m => ({
        id: m._id,
        name: m.name,
        role: m.role,
        photo: m.photo?.url || null,
        linkedin: m.linkedin,
        github: m.github,
      })) || [],
      tags: project.tags || [],
      externalLink: project.externalLink,
      githubLink: project.githubLink,
      createdBy: project.createdBy ? {
        id: project.createdBy._id,
        name: `${project.createdBy.firstName} ${project.createdBy.lastName}`,
      } : null,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    };
  }

  /**
   * Transform project for admin response
   */
  static adminResponse(project) {
    return {
      ...ProjectDTO.detailResponse(project),
      createdBy: project.createdBy,
      stats: project.stats,
    };
  }

  /**
   * Transform create request to domain
   */
  static toDomain(data, createdBy) {
    return {
      title: data.title,
      slug: data.slug,
      description: data.description,
      shortDescription: data.shortDescription,
      objectives: data.objectives,
      impact: data.impact,
      technologies: data.technologies,
      images: data.images,
      year: data.year,
      category: data.category,
      status: data.status || 'en_cours',
      isPublished: data.isPublished || false,
      isFeatured: data.isFeatured || false,
      partners: data.partners,
      teamMembers: data.teamMembers,
      tags: data.tags,
      externalLink: data.externalLink,
      githubLink: data.githubLink,
      createdBy,
    };
  }

  /**
   * Transform update request to domain
   */
  static updateToDomain(data) {
    const update = {};
    
    if (data.title !== undefined) update.title = data.title;
    if (data.description !== undefined) update.description = data.description;
    if (data.shortDescription !== undefined) update.shortDescription = data.shortDescription;
    if (data.objectives !== undefined) update.objectives = data.objectives;
    if (data.impact !== undefined) update.impact = data.impact;
    if (data.technologies !== undefined) update.technologies = data.technologies;
    if (data.images !== undefined) update.images = data.images;
    if (data.year !== undefined) update.year = data.year;
    if (data.category !== undefined) update.category = data.category;
    if (data.status !== undefined) update.status = data.status;
    if (data.isFeatured !== undefined) update.isFeatured = data.isFeatured;
    if (data.partners !== undefined) update.partners = data.partners;
    if (data.teamMembers !== undefined) update.teamMembers = data.teamMembers;
    if (data.tags !== undefined) update.tags = data.tags;
    if (data.externalLink !== undefined) update.externalLink = data.externalLink;
    if (data.githubLink !== undefined) update.githubLink = data.githubLink;
    
    return update;
  }

  /**
   * Transform category stats response
   */
  static categoryStatsResponse(categories) {
    return categories.map(cat => ({
      category: cat._id,
      count: cat.count,
    }));
  }

  /**
   * Transform year stats response
   */
  static yearStatsResponse(years) {
    return years.map(year => ({
      year: year._id,
      count: year.count,
    }));
  }

  /**
   * Transform technology stats response
   */
  static technologyStatsResponse(technologies) {
    return technologies.map(tech => ({
      technology: tech._id,
      count: tech.count,
    }));
  }
}

export default ProjectDTO;