// src/api/v1/dto/common.dto.js
class CommonDTO {
  /**
   * Transform pagination metadata
   */
  static paginationMeta(page, limit, total, pages) {
    return {
      currentPage: page,
      itemsPerPage: limit,
      totalItems: total,
      totalPages: pages,
      hasNextPage: page < pages,
      hasPrevPage: page > 1,
    };
  }

  /**
   * Transform error response
   */
  static errorResponse(message, statusCode, details = null) {
    const response = {
      success: false,
      message,
      statusCode,
      timestamp: new Date().toISOString(),
    };
    
    if (details) {
      response.details = details;
    }
    
    return response;
  }

  /**
   * Transform success response
   */
  static successResponse(data, message = 'Success', meta = null) {
    const response = {
      success: true,
      message,
      data,
      timestamp: new Date().toISOString(),
    };
    
    if (meta) {
      response.meta = meta;
    }
    
    return response;
  }

  /**
   * Transform list response with pagination
   */
  static listResponse(data, pagination) {
    return {
      data,
      pagination: CommonDTO.paginationMeta(
        pagination.page,
        pagination.limit,
        pagination.total,
        pagination.pages
      ),
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Transform upload response
   */
  static uploadResponse(file) {
    return {
      url: file.url,
      publicId: file.publicId,
      width: file.width,
      height: file.height,
      format: file.format,
      size: file.size,
      message: 'File uploaded successfully',
    };
  }

  /**
   * Transform delete response
   */
  static deleteResponse(resourceId, resourceType) {
    return {
      message: `${resourceType} deleted successfully`,
      id: resourceId,
      deletedAt: new Date().toISOString(),
    };
  }

  /**
   * Transform bulk operation response
   */
  static bulkOperationResponse(successCount, failedCount, errors = []) {
    return {
      successCount,
      failedCount,
      total: successCount + failedCount,
      errors: errors.length > 0 ? errors : undefined,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Transform search response
   */
  static searchResponse(results, query, took) {
    return {
      query,
      results,
      total: results.length,
      took: `${took}ms`,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Transform export response
   */
  static exportResponse(fileUrl, format, recordCount) {
    return {
      message: 'Export completed successfully',
      fileUrl,
      format,
      recordCount,
      expiresIn: '24 hours',
      downloadUrl: fileUrl,
    };
  }

  /**
   * Transform health check response
   */
  static healthResponse(status, uptime, timestamp) {
    return {
      status,
      uptime: `${Math.floor(uptime)} seconds`,
      timestamp,
      services: {
        database: 'connected',
        redis: 'connected',
        api: 'running',
      },
    };
  }

  /**
   * Transform stats summary response
   */
  static statsSummaryResponse(stats) {
    return {
      summary: {
        total: stats.total,
        active: stats.active,
        inactive: stats.inactive,
        growth: stats.growth,
      },
      breakdown: stats.breakdown,
      period: stats.period,
      generatedAt: new Date().toISOString(),
    };
  }
}

export default CommonDTO;