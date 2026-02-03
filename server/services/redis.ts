
// Mocking Redis implementation logic for the enterprise feed
// In a real environment: import Redis from 'ioredis';
// const redis = new Redis(process.env.REDIS_URL);

class RedisService {
  private cache: Map<string, any> = new Map();

  async set(key: string, value: any, expiry: number = 3600) {
    this.cache.set(key, JSON.stringify(value));
    // Simulate TTL
    setTimeout(() => this.cache.delete(key), expiry * 1000);
  }

  async get(key: string) {
    const val = this.cache.get(key);
    return val ? JSON.parse(val) : null;
  }

  async delete(key: string) {
    this.cache.delete(key);
  }

  async clearFeedCache() {
    this.cache.delete('global_feed');
    console.log('Redis: Global feed cache cleared.');
  }
}

export const redisService = new RedisService();
