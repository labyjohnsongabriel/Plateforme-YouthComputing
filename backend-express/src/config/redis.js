// src/config/redis.js
import Redis from 'ioredis';
import config from './index.js';
import logger from '../api/v1/utils/logger.js';

/**
 * Redis Client Configuration for Youth Computing Backend
 * Provides connection pooling, retry strategies, and event handling
 */
class RedisClient {
  constructor() {
    this.client = null;
    this.isConnected = false;
    this.retryCount = 0;
    this.maxRetries = 10;
  }

  /**
   * Generate Redis connection URL from config
   */
  getRedisUrl() {
    if (config.redis && config.redis.url) {
      return config.redis.url;
    }
    
    // Default to localhost if no URL provided
    const host = process.env.REDIS_HOST || 'localhost';
    const port = process.env.REDIS_PORT || 6379;
    const password = process.env.REDIS_PASSWORD;
    const db = process.env.REDIS_DB || 0;
    
    if (password) {
      return `redis://:${password}@${host}:${port}/${db}`;
    }
    return `redis://${host}:${port}/${db}`;
  }

  /**
   * Calculate retry delay with exponential backoff
   */
  getRetryDelay(attempts) {
    const baseDelay = 1000; // 1 second
    const maxDelay = 30000; // 30 seconds
    const delay = Math.min(baseDelay * Math.pow(2, attempts), maxDelay);
    return delay;
  }

  /**
   * Connect to Redis with retry strategy
   */
  async connect() {
    if (this.client && this.isConnected) {
      logger.info('Redis already connected');
      return this.client;
    }

    const redisUrl = this.getRedisUrl();
    
    // Skip Redis if not configured in production
    if (process.env.NODE_ENV === 'production' && !process.env.REDIS_URL && !process.env.REDIS_HOST) {
      logger.warn('Redis not configured. Running without cache. Set REDIS_URL or REDIS_HOST to enable.');
      return null;
    }

    try {
      this.client = new Redis(redisUrl, {
        // Connection options
        retryStrategy: (times) => {
          if (times > this.maxRetries) {
            logger.error(`Redis connection failed after ${times} attempts`);
            return null; // Stop retrying
          }
          
          const delay = this.getRetryDelay(times);
          logger.info(`Redis connection attempt ${times}, retrying in ${delay}ms...`);
          return delay;
        },
        
        // Connection timeout
        connectTimeout: 10000, // 10 seconds
        keepAlive: 30000, // 30 seconds
        family: 4, // IPv4
        
        // Performance options
        lazyConnect: false,
        enableReadyCheck: true,
        maxRetriesPerRequest: 3,
        
        // TLS/SSL options (if needed)
        tls: process.env.REDIS_TLS === 'true' ? {} : null,
        
        // Command timeout
        commandTimeout: 5000, // 5 seconds
      });

      // Event handlers
      this.client.on('connect', () => {
        logger.info('Redis connecting...');
        this.retryCount = 0;
      });

      this.client.on('ready', () => {
        this.isConnected = true;
        logger.info('Redis connected successfully');
      });

      this.client.on('error', (error) => {
        logger.error('Redis error:', error.message);
        this.isConnected = false;
      });

      this.client.on('close', () => {
        logger.warn('Redis connection closed');
        this.isConnected = false;
      });

      this.client.on('reconnecting', () => {
        logger.info('Redis reconnecting...');
      });

      this.client.on('end', () => {
        logger.info('Redis connection ended');
        this.isConnected = false;
      });

      // Wait for ready event
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Redis connection timeout'));
        }, 10000);

        this.client.once('ready', () => {
          clearTimeout(timeout);
          resolve();
        });

        this.client.once('error', (err) => {
          clearTimeout(timeout);
          reject(err);
        });
      });

      return this.client;
    } catch (error) {
      logger.error('Failed to connect to Redis:', error.message);
      this.isConnected = false;
      return null;
    }
  }

  /**
   * Get Redis client instance
   */
  getClient() {
    return this.client;
  }

  /**
   * Check if Redis is connected
   */
  isReady() {
    return this.isConnected && this.client && this.client.status === 'ready';
  }

  /**
   * Set value with expiration
   */
  async set(key, value, ttlSeconds = 300) {
    if (!this.isReady()) return false;
    
    try {
      const serialized = typeof value === 'string' ? value : JSON.stringify(value);
      if (ttlSeconds > 0) {
        await this.client.setex(key, ttlSeconds, serialized);
      } else {
        await this.client.set(key, serialized);
      }
      return true;
    } catch (error) {
      logger.error('Redis set error:', error);
      return false;
    }
  }

  /**
   * Get value by key
   */
  async get(key, deserialize = true) {
    if (!this.isReady()) return null;
    
    try {
      const value = await this.client.get(key);
      if (!value) return null;
      
      if (deserialize) {
        try {
          return JSON.parse(value);
        } catch {
          return value;
        }
      }
      return value;
    } catch (error) {
      logger.error('Redis get error:', error);
      return null;
    }
  }

  /**
   * Delete key(s)
   */
  async del(...keys) {
    if (!this.isReady() || keys.length === 0) return false;
    
    try {
      await this.client.del(...keys);
      return true;
    } catch (error) {
      logger.error('Redis del error:', error);
      return false;
    }
  }

  /**
   * Check if key exists
   */
  async exists(key) {
    if (!this.isReady()) return false;
    
    try {
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      logger.error('Redis exists error:', error);
      return false;
    }
  }

  /**
   * Set expiration on key
   */
  async expire(key, ttlSeconds) {
    if (!this.isReady()) return false;
    
    try {
      await this.client.expire(key, ttlSeconds);
      return true;
    } catch (error) {
      logger.error('Redis expire error:', error);
      return false;
    }
  }

  /**
   * Increment counter
   */
  async incr(key) {
    if (!this.isReady()) return null;
    
    try {
      return await this.client.incr(key);
    } catch (error) {
      logger.error('Redis incr error:', error);
      return null;
    }
  }

  /**
   * Increment by value
   */
  async incrBy(key, increment) {
    if (!this.isReady()) return null;
    
    try {
      return await this.client.incrby(key, increment);
    } catch (error) {
      logger.error('Redis incrby error:', error);
      return null;
    }
  }

  /**
   * Get all keys matching pattern
   */
  async keys(pattern) {
    if (!this.isReady()) return [];
    
    try {
      return await this.client.keys(pattern);
    } catch (error) {
      logger.error('Redis keys error:', error);
      return [];
    }
  }

  /**
   * Delete all keys matching pattern
   */
  async deletePattern(pattern) {
    if (!this.isReady()) return 0;
    
    try {
      const keys = await this.keys(pattern);
      if (keys.length > 0) {
        await this.del(...keys);
        return keys.length;
      }
      return 0;
    } catch (error) {
      logger.error('Redis deletePattern error:', error);
      return 0;
    }
  }

  /**
   * Flush all database
   */
  async flushAll() {
    if (!this.isReady()) return false;
    
    try {
      await this.client.flushall();
      logger.info('Redis cache flushed');
      return true;
    } catch (error) {
      logger.error('Redis flushAll error:', error);
      return false;
    }
  }

  /**
   * Get Redis info
   */
  async getInfo() {
    if (!this.isReady()) {
      return {
        connected: false,
        status: 'disconnected',
      };
    }
    
    try {
      const info = await this.client.info();
      const memory = await this.client.info('memory');
      const stats = await this.client.info('stats');
      
      // Parse memory info
      const usedMemory = memory.match(/used_memory_human:([^\n]+)/)?.[1] || 'N/A';
      const maxMemory = memory.match(/maxmemory_human:([^\n]+)/)?.[1] || 'N/A';
      
      // Parse stats
      const totalCommands = stats.match(/total_commands_processed:([^\n]+)/)?.[1] || '0';
      
      return {
        connected: true,
        status: this.client.status,
        version: info.match(/redis_version:([^\n]+)/)?.[1] || 'N/A',
        uptime: info.match(/uptime_in_seconds:([^\n]+)/)?.[1] || '0',
        usedMemory,
        maxMemory,
        totalCommandsProcessed: totalCommands,
        connectedClients: info.match(/connected_clients:([^\n]+)/)?.[1] || '0',
      };
    } catch (error) {
      logger.error('Redis getInfo error:', error);
      return {
        connected: true,
        status: this.client.status,
        error: error.message,
      };
    }
  }

  /**
   * Set hash field
   */
  async hset(key, field, value) {
    if (!this.isReady()) return false;
    
    try {
      const serialized = typeof value === 'string' ? value : JSON.stringify(value);
      await this.client.hset(key, field, serialized);
      return true;
    } catch (error) {
      logger.error('Redis hset error:', error);
      return false;
    }
  }

  /**
   * Get hash field
   */
  async hget(key, field, deserialize = true) {
    if (!this.isReady()) return null;
    
    try {
      const value = await this.client.hget(key, field);
      if (!value) return null;
      
      if (deserialize) {
        try {
          return JSON.parse(value);
        } catch {
          return value;
        }
      }
      return value;
    } catch (error) {
      logger.error('Redis hget error:', error);
      return null;
    }
  }

  /**
   * Get all hash fields
   */
  async hgetall(key, deserialize = true) {
    if (!this.isReady()) return {};
    
    try {
      const data = await this.client.hgetall(key);
      if (!data || Object.keys(data).length === 0) return {};
      
      if (deserialize) {
        const result = {};
        for (const [field, value] of Object.entries(data)) {
          try {
            result[field] = JSON.parse(value);
          } catch {
            result[field] = value;
          }
        }
        return result;
      }
      return data;
    } catch (error) {
      logger.error('Redis hgetall error:', error);
      return {};
    }
  }

  /**
   * Delete hash field
   */
  async hdel(key, ...fields) {
    if (!this.isReady() || fields.length === 0) return false;
    
    try {
      await this.client.hdel(key, ...fields);
      return true;
    } catch (error) {
      logger.error('Redis hdel error:', error);
      return false;
    }
  }

  /**
   * Add to set
   */
  async sadd(key, ...members) {
    if (!this.isReady() || members.length === 0) return 0;
    
    try {
      return await this.client.sadd(key, ...members);
    } catch (error) {
      logger.error('Redis sadd error:', error);
      return 0;
    }
  }

  /**
   * Get set members
   */
  async smembers(key) {
    if (!this.isReady()) return [];
    
    try {
      return await this.client.smembers(key);
    } catch (error) {
      logger.error('Redis smembers error:', error);
      return [];
    }
  }

  /**
   * Remove from set
   */
  async srem(key, ...members) {
    if (!this.isReady() || members.length === 0) return 0;
    
    try {
      return await this.client.srem(key, ...members);
    } catch (error) {
      logger.error('Redis srem error:', error);
      return 0;
    }
  }

  /**
   * Add to sorted set
   */
  async zadd(key, score, member) {
    if (!this.isReady()) return 0;
    
    try {
      return await this.client.zadd(key, score, member);
    } catch (error) {
      logger.error('Redis zadd error:', error);
      return 0;
    }
  }

  /**
   * Get sorted set range
   */
  async zrange(key, start, stop, withScores = false) {
    if (!this.isReady()) return [];
    
    try {
      if (withScores) {
        return await this.client.zrange(key, start, stop, 'WITHSCORES');
      }
      return await this.client.zrange(key, start, stop);
    } catch (error) {
      logger.error('Redis zrange error:', error);
      return [];
    }
  }

  /**
   * Get sorted set reverse range
   */
  async zrevrange(key, start, stop, withScores = false) {
    if (!this.isReady()) return [];
    
    try {
      if (withScores) {
        return await this.client.zrevrange(key, start, stop, 'WITHSCORES');
      }
      return await this.client.zrevrange(key, start, stop);
    } catch (error) {
      logger.error('Redis zrevrange error:', error);
      return [];
    }
  }

  /**
   * Acquire distributed lock
   */
  async acquireLock(lockKey, ttlSeconds = 10) {
    if (!this.isReady()) return null;
    
    const lockValue = `${Date.now()}-${Math.random()}`;
    const result = await this.client.set(lockKey, lockValue, 'EX', ttlSeconds, 'NX');
    
    if (result === 'OK') {
      return lockValue;
    }
    return null;
  }

  /**
   * Release distributed lock
   */
  async releaseLock(lockKey, lockValue) {
    if (!this.isReady()) return false;
    
    // Lua script for atomic release
    const script = `
      if redis.call("get", KEYS[1]) == ARGV[1] then
        return redis.call("del", KEYS[1])
      else
        return 0
      end
    `;
    
    const result = await this.client.eval(script, 1, lockKey, lockValue);
    return result === 1;
  }

  /**
   * Publish message to channel
   */
  async publish(channel, message) {
    if (!this.isReady()) return false;
    
    try {
      const serialized = typeof message === 'string' ? message : JSON.stringify(message);
      await this.client.publish(channel, serialized);
      return true;
    } catch (error) {
      logger.error('Redis publish error:', error);
      return false;
    }
  }

  /**
   * Subscribe to channel
   */
  subscribe(channel, callback) {
    if (!this.isReady()) return;
    
    const subscriber = this.client.duplicate();
    subscriber.subscribe(channel);
    
    subscriber.on('message', (ch, message) => {
      if (ch === channel) {
        try {
          const data = JSON.parse(message);
          callback(data);
        } catch {
          callback(message);
        }
      }
    });
    
    return subscriber;
  }

  /**
   * Disconnect from Redis
   */
  async disconnect() {
    if (this.client) {
      await this.client.quit();
      this.client = null;
      this.isConnected = false;
      logger.info('Redis disconnected');
    }
  }

  /**
   * Ping Redis server
   */
  async ping() {
    if (!this.isReady()) return false;
    
    try {
      const result = await this.client.ping();
      return result === 'PONG';
    } catch (error) {
      logger.error('Redis ping error:', error);
      return false;
    }
  }

  /**
   * Get TTL for key
   */
  async ttl(key) {
    if (!this.isReady()) return -2;
    
    try {
      return await this.client.ttl(key);
    } catch (error) {
      logger.error('Redis ttl error:', error);
      return -2;
    }
  }

  /**
   * Batch operations using pipeline
   */
  pipeline() {
    if (!this.isReady()) return null;
    return this.client.pipeline();
  }

  /**
   * Execute multi command (transaction)
   */
  multi() {
    if (!this.isReady()) return null;
    return this.client.multi();
  }
}

// Export singleton instance
const redisClient = new RedisClient();

export default redisClient;