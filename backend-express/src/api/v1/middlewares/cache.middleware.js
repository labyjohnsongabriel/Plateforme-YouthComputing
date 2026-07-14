// src/api/v1/middlewares/cache.middleware.js
import redisClient from '../../../config/redis.js';
import crypto from 'crypto';
import http from 'http';

/**
 * Cache middleware using Redis
 * Implements intelligent caching strategy with TTL and invalidation patterns
 */
class CacheMiddleware {
  constructor() {
    this.defaultTTL = 300; // 5 minutes in seconds
    this.longTTL = 3600; // 1 hour
    this.shortTTL = 60; // 1 minute
  }

  /**
   * Generate cache key from request
   */
  generateCacheKey(req) {
    const { originalUrl, query, user } = req;
    const userPart = user && user._id ? `user_${user._id}` : 'public';
    const queryPart = Object.keys(query).length > 0 
      ? `_${JSON.stringify(query)}` 
      : '';
    
    // Normalize URL to avoid duplicate slashes
    const normalizedUrl = originalUrl.replace(/\/+/g, '/');
    
    return `${userPart}:${normalizedUrl}${queryPart}`;
  }

  /**
   * Determine TTL based on request type
   */
  getTTL(req) {
    const { method, originalUrl } = req;
    
    // POST, PUT, DELETE requests shouldn't be cached by default
    if (method !== 'GET') {
      return 0;
    }
    
    // Long cache for public homepage and static content
    if (originalUrl === '/' || originalUrl === '/api/v1/') {
      return this.longTTL;
    }
    
    // Short cache for search results
    if (originalUrl.includes('/search') || originalUrl.includes('?search')) {
      return this.shortTTL;
    }
    
    // Medium cache for list endpoints
    if (originalUrl.includes('/api/v1/formations') || 
        originalUrl.includes('/api/v1/articles') ||
        originalUrl.includes('/api/v1/projects')) {
      return this.defaultTTL;
    }
    
    // Default TTL
    return this.defaultTTL;
  }

  /**
   * Main cache middleware - GET requests only
   */
  async cacheMiddleware(req, res, next) {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }
    
    // Skip cache for authenticated admin requests
    if (req.user && (req.user.role === 'admin' || req.user.role === 'super_admin')) {
      return next();
    }
    
    // Skip cache if specifically disabled
    if (req.headers['x-skip-cache'] === 'true') {
      return next();
    }
    
    const redis = redisClient.getClient();
    if (!redis) {
      return next();
    }
    
    const cacheKey = this.generateCacheKey(req);
    const ttl = this.getTTL(req);
    
    if (ttl === 0) {
      return next();
    }
    
    try {
      const cachedData = await redis.get(cacheKey);
      
      if (cachedData) {
        const data = JSON.parse(cachedData);
        
        // Add cache hit header
        res.setHeader('X-Cache-Hit', 'true');
        res.setHeader('X-Cache-TTL', ttl);
        
        return res.status(200).json(data);
      }
      
      // Store original send function
      const originalSend = res.json;
      
      // Override json method to cache response
      res.json = function(data) {
        // Only cache successful responses
        if (res.statusCode === 200 && data && data.success !== false) {
          redis.setex(cacheKey, ttl, JSON.stringify(data)).catch(err => {
            console.error('Cache storage error:', err);
          });
        }
        
        // Add cache miss header
        res.setHeader('X-Cache-Hit', 'false');
        
        // Call original send
        originalSend.call(this, data);
      };
      
      next();
    } catch (error) {
      console.error('Cache middleware error:', error);
      next();
    }
  }

  /**
   * Invalidate cache by pattern
   */
  async invalidatePattern(pattern) {
    const redis = redisClient.getClient();
    if (!redis) return;
    
    try {
      const keys = await redis.keys(`*${pattern}*`);
      if (keys.length > 0) {
        await redis.del(...keys);
        console.log(`Invalidated ${keys.length} cache keys matching pattern: ${pattern}`);
      }
    } catch (error) {
      console.error('Cache invalidation error:', error);
    }
  }

  /**
   * Invalidate cache for specific resources after mutation
   */
  async invalidateResource(resourceType, resourceId = null) {
    const patterns = [];
    
    switch (resourceType) {
      case 'formation':
        patterns.push('public:/api/v1/formations');
        patterns.push('public:/api/v1/formations/*');
        if (resourceId) {
          patterns.push(`public:/api/v1/formations/${resourceId}`);
        }
        break;
        
      case 'article':
        patterns.push('public:/api/v1/articles');
        patterns.push('public:/api/v1/articles/*');
        patterns.push('public:/api/v1/articles/featured');
        patterns.push('public:/api/v1/articles/category/*');
        if (resourceId) {
          patterns.push(`public:/api/v1/articles/${resourceId}`);
        }
        break;
        
      case 'project':
        patterns.push('public:/api/v1/projects');
        patterns.push('public:/api/v1/projects/*');
        patterns.push('public:/api/v1/projects/featured');
        patterns.push('public:/api/v1/projects/category/*');
        patterns.push('public:/api/v1/projects/years');
        if (resourceId) {
          patterns.push(`public:/api/v1/projects/${resourceId}`);
        }
        break;
        
      case 'y2c':
        patterns.push('public:/api/v1/y2c/events/upcoming');
        break;
        
      case 'team':
        patterns.push('public:/api/v1/team');
        patterns.push('public:/api/v1/team/active');
        patterns.push('public:/api/v1/team/departments');
        patterns.push('public:/api/v1/team/department/*');
        break;
        
      case 'dashboard':
        patterns.push('admin:/api/v1/dashboard/*');
        break;
        
      default:
        patterns.push(`public:/api/v1/${resourceType}`);
    }
    
    for (const pattern of patterns) {
      await this.invalidatePattern(pattern);
    }
  }

  /**
   * Clear all cache
   */
  async clearAllCache() {
    const redis = redisClient.getClient();
    if (!redis) return;
    
    try {
      await redis.flushall();
      console.log('All cache cleared');
    } catch (error) {
      console.error('Cache clear error:', error);
    }
  }

  /**
   * Middleware to cache user-specific data
   */
  async userCacheMiddleware(req, res, next) {
    if (req.method !== 'GET') {
      return next();
    }
    
    const redis = redisClient.getClient();
    if (!redis) {
      return next();
    }
    
    const cacheKey = `user:${req.userId}:${req.originalUrl}`;
    const ttl = 60; // 1 minute for user data
    
    try {
      const cachedData = await redis.get(cacheKey);
      
      if (cachedData) {
        const data = JSON.parse(cachedData);
        res.setHeader('X-Cache-Hit', 'true');
        return res.status(200).json(data);
      }
      
      const originalSend = res.json;
      
      res.json = function(data) {
        if (res.statusCode === 200) {
          redis.setex(cacheKey, ttl, JSON.stringify(data)).catch(err => {
            console.error('User cache storage error:', err);
          });
        }
        
        originalSend.call(this, data);
      };
      
      next();
    } catch (error) {
      console.error('User cache error:', error);
      next();
    }
  }

  /**
   * Invalidate user cache
   */
  async invalidateUserCache(userId) {
    const redis = redisClient.getClient();
    if (!redis) return;
    
    try {
      const keys = await redis.keys(`user:${userId}:*`);
      if (keys.length > 0) {
        await redis.del(...keys);
        console.log(`Invalidated ${keys.length} cache keys for user: ${userId}`);
      }
    } catch (error) {
      console.error('User cache invalidation error:', error);
    }
  }

  /**
   * Conditional cache based on If-None-Match header
   */
  async etagCacheMiddleware(req, res, next) {
    const redis = redisClient.getClient();
    if (!redis) {
      return next();
    }
    
    const cacheKey = this.generateCacheKey(req);
    
    try {
      const cachedEtag = await redis.get(`${cacheKey}:etag`);
      const ifNoneMatch = req.headers['if-none-match'];
      
      if (ifNoneMatch && cachedEtag && ifNoneMatch === cachedEtag) {
        res.status(304).end();
        return;
      }
      
      const originalSend = res.json;
      
      res.json = function(data) {
        if (res.statusCode === 200) {
          const etag = crypto
            .createHash('md5')
            .update(JSON.stringify(data))
            .digest('hex');
          
          res.setHeader('ETag', `"${etag}"`);
          redis.setex(`${cacheKey}:etag`, this.getTTL(req), etag).catch(err => {
            console.error('ETag cache error:', err);
          });
        }
        
        originalSend.call(this, data);
      };
      
      next();
    } catch (error) {
      console.error('ETag cache error:', error);
      next();
    }
  }

  /**
   * Stale-While-Revalidate cache strategy
   * Returns stale cache while updating in background
   */
  async swrCacheMiddleware(req, res, next) {
    if (req.method !== 'GET') {
      return next();
    }
    
    const redis = redisClient.getClient();
    if (!redis) {
      return next();
    }
    
    const cacheKey = this.generateCacheKey(req);
    const staleTTL = 86400; // 24 hours for stale data
    const revalidateTTL = this.getTTL(req);
    
    try {
      const cachedData = await redis.get(cacheKey);
      
      if (cachedData) {
        const { data, timestamp } = JSON.parse(cachedData);
        const age = (Date.now() - timestamp) / 1000;
        
        // If cache is still fresh, return it
        if (age < revalidateTTL) {
          res.setHeader('X-Cache-Hit', 'true');
          res.setHeader('X-Cache-Age', Math.floor(age));
          return res.status(200).json(data);
        }
        
        // If cache is stale but within stale window, return stale and revalidate in background
        if (age < staleTTL) {
          res.setHeader('X-Cache-Hit', 'stale');
          res.setHeader('X-Cache-Age', Math.floor(age));
          
          // Trigger background revalidation
          this.revalidateInBackground(cacheKey, req, revalidateTTL);
          
          return res.status(200).json(data);
        }
      }
      
      // No cache or stale expired - proceed normally
      const originalSend = res.json;
      
      res.json = function(data) {
        if (res.statusCode === 200) {
          const cacheData = {
            data,
            timestamp: Date.now(),
          };
          redis.setex(cacheKey, staleTTL, JSON.stringify(cacheData)).catch(err => {
            console.error('SWR cache storage error:', err);
          });
        }
        
        originalSend.call(this, data);
      };
      
      next();
    } catch (error) {
      console.error('SWR cache error:', error);
      next();
    }
  }

  /**
   * Background revalidation for SWR cache
   */
  async revalidateInBackground(cacheKey, req, ttl) {
    const redis = redisClient.getClient();
    if (!redis) return;
    
    // Clone request to avoid modifying original
    const requestClone = {
      method: req.method,
      url: req.url,
      headers: { ...req.headers, 'x-skip-cache': 'true' },
    };
    
    // Make request to get fresh data
    const url = new URL(requestClone.url, `http://${req.headers.host}`);
    
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: 'GET',
      headers: requestClone.headers,
    };
    
    const freshRequest = http.request(options, (response) => {
      let data = '';
      response.on('data', chunk => data += chunk);
      response.on('end', () => {
        if (response.statusCode === 200) {
          try {
            const jsonData = JSON.parse(data);
            const cacheData = {
              data: jsonData,
              timestamp: Date.now(),
            };
            redis.setex(cacheKey, 86400, JSON.stringify(cacheData)).catch(err => {
              console.error('Background revalidation cache error:', err);
            });
          } catch (err) {
            console.error('Background revalidation parse error:', err);
          }
        }
      });
    });
    
    freshRequest.on('error', (err) => {
      console.error('Background revalidation request error:', err);
    });
    
    freshRequest.end();
  }

  /**
   * Rate-limited cache for expensive operations
   * Limits number of cache misses per time window
   */
  rateLimitedCache(missesPerWindow = 10, windowMs = 60000) {
    const misses = new Map();
    
    return async (req, res, next) => {
      const clientIp = req.ip || req.connection.remoteAddress;
      const now = Date.now();
      
      // Clean up old entries
      for (const [ip, timestamps] of misses.entries()) {
        const validTimestamps = timestamps.filter(t => now - t < windowMs);
        if (validTimestamps.length === 0) {
          misses.delete(ip);
        } else {
          misses.set(ip, validTimestamps);
        }
      }
      
      const clientMisses = misses.get(clientIp) || [];
      
      if (clientMisses.length >= missesPerWindow) {
        return res.status(429).json({
          success: false,
          message: 'Too many cache misses. Please slow down.',
          retryAfter: Math.ceil(windowMs / 1000),
        });
      }
      
      const redis = redisClient.getClient();
      if (!redis) {
        return next();
      }
      
      const cacheKey = this.generateCacheKey(req);
      const ttl = this.getTTL(req);
      
      try {
        const cachedData = await redis.get(cacheKey);
        
        if (cachedData) {
          const data = JSON.parse(cachedData);
          res.setHeader('X-Cache-Hit', 'true');
          return res.status(200).json(data);
        }
        
        // Record cache miss
        clientMisses.push(now);
        misses.set(clientIp, clientMisses);
        
        const originalSend = res.json;
        
        res.json = function(data) {
          if (res.statusCode === 200 && data && data.success !== false) {
            redis.setex(cacheKey, ttl, JSON.stringify(data)).catch(err => {
              console.error('Cache storage error:', err);
            });
          }
          
          originalSend.call(this, data);
        };
        
        next();
      } catch (error) {
        console.error('Rate-limited cache error:', error);
        next();
      }
    };
  }
}

// Export singleton instance
const cacheMiddleware = new CacheMiddleware();

// Export individual middleware functions for easy use
export const cache = (req, res, next) => cacheMiddleware.cacheMiddleware(req, res, next);
export const userCache = (req, res, next) => cacheMiddleware.userCacheMiddleware(req, res, next);
export const etagCache = (req, res, next) => cacheMiddleware.etagCacheMiddleware(req, res, next);
export const swrCache = (req, res, next) => cacheMiddleware.swrCacheMiddleware(req, res, next);
export const rateLimitedCache = (missesPerWindow, windowMs) => 
  cacheMiddleware.rateLimitedCache(missesPerWindow, windowMs);
export const invalidatePattern = (pattern) => cacheMiddleware.invalidatePattern(pattern);
export const invalidateResource = (resourceType, resourceId) => 
  cacheMiddleware.invalidateResource(resourceType, resourceId);
export const invalidateUserCache = (userId) => cacheMiddleware.invalidateUserCache(userId);
export const clearAllCache = () => cacheMiddleware.clearAllCache();