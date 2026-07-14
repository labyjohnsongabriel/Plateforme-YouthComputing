// src/api/v1/dto/article.dto.js
class ArticleDTO {
  /**
   * Transform article for list response
   */
  static listResponse(article) {
    return {
      id: article._id,
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      featuredImage: article.featuredImage?.url || null,
      category: article.category,
      tags: article.tags,
      author: article.author ? {
        id: article.author._id,
        name: `${article.author.firstName} ${article.author.lastName}`,
        avatar: article.author.avatar?.url || null,
      } : null,
      isPublished: article.isPublished,
      isFeatured: article.isFeatured,
      publishedAt: article.publishedAt,
      readTime: article.readTime,
      stats: {
        views: article.stats?.views || 0,
        likes: article.stats?.likes || 0,
        shares: article.stats?.shares || 0,
      },
      createdAt: article.createdAt,
    };
  }

  /**
   * Transform article for detail response
   */
  static detailResponse(article) {
    return {
      id: article._id,
      title: article.title,
      slug: article.slug,
      content: article.content,
      excerpt: article.excerpt,
      featuredImage: article.featuredImage,
      category: article.category,
      tags: article.tags,
      author: article.author ? {
        id: article.author._id,
        name: `${article.author.firstName} ${article.author.lastName}`,
        bio: article.author.bio,
        avatar: article.author.avatar?.url || null,
        email: article.author.email,
      } : null,
      isPublished: article.isPublished,
      isFeatured: article.isFeatured,
      publishedAt: article.publishedAt,
      readTime: article.readTime,
      stats: {
        views: article.stats?.views || 0,
        likes: article.stats?.likes || 0,
        shares: article.stats?.shares || 0,
      },
      seo: article.seo,
      socialShareImage: article.socialShareImage?.url || null,
      relatedArticles: article.relatedArticles?.map(a => ({
        id: a._id,
        title: a.title,
        slug: a.slug,
        featuredImage: a.featuredImage?.url || null,
        publishedAt: a.publishedAt,
      })) || [],
      createdAt: article.createdAt,
      updatedAt: article.updatedAt,
    };
  }

  /**
   * Transform article for admin response
   */
  static adminResponse(article) {
    return {
      ...ArticleDTO.detailResponse(article),
      isDraft: article.isDraft,
      stats: article.stats,
      seo: article.seo,
    };
  }

  /**
   * Transform create request to domain
   */
  static toDomain(data, authorId) {
    return {
      title: data.title,
      slug: data.slug,
      content: data.content,
      excerpt: data.excerpt,
      featuredImage: data.featuredImage,
      category: data.category,
      tags: data.tags || [],
      author: authorId,
      isPublished: data.isPublished || false,
      isFeatured: data.isFeatured || false,
      isDraft: !data.isPublished,
      seo: data.seo,
      socialShareImage: data.socialShareImage,
      relatedArticles: data.relatedArticles,
    };
  }

  /**
   * Transform update request to domain
   */
  static updateToDomain(data) {
    const update = {};
    
    if (data.title !== undefined) update.title = data.title;
    if (data.content !== undefined) update.content = data.content;
    if (data.excerpt !== undefined) update.excerpt = data.excerpt;
    if (data.featuredImage !== undefined) update.featuredImage = data.featuredImage;
    if (data.category !== undefined) update.category = data.category;
    if (data.tags !== undefined) update.tags = data.tags;
    if (data.isFeatured !== undefined) update.isFeatured = data.isFeatured;
    if (data.seo !== undefined) update.seo = data.seo;
    if (data.socialShareImage !== undefined) update.socialShareImage = data.socialShareImage;
    if (data.relatedArticles !== undefined) update.relatedArticles = data.relatedArticles;
    
    return update;
  }

  /**
   * Transform category stats response
   */
  static categoryStatsResponse(categories) {
    return categories.map(cat => ({
      name: cat._id,
      count: cat.count,
    }));
  }

  /**
   * Transform tag stats response
   */
  static tagStatsResponse(tags) {
    return tags.map(tag => ({
      name: tag._id,
      count: tag.count,
    }));
  }
}

export default ArticleDTO;