// src/services/cache.service.ts
class CacheService {
    private cache: Map<string, { data: any; timestamp: number }> = new Map();
    private readonly DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes

    set(key: string, data: any, ttl?: number): void {
        this.cache.set(key, {
            data,
            timestamp: Date.now() + (ttl || this.DEFAULT_TTL)
        });
    }

    get<T>(key: string): T | null {
        const entry = this.cache.get(key);
        if (!entry) return null;
        
        if (Date.now() > entry.timestamp) {
            this.cache.delete(key);
            return null;
        }
        
        return entry.data as T;
    }

    clear(): void {
        this.cache.clear();
    }

    delete(key: string): void {
        this.cache.delete(key);
    }
}

export const cacheService = new CacheService();