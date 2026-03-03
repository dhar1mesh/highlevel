import { RedisSingleton } from "../connections/redis.ts";

export class Cache {
  private static instance: Cache;
  private client = RedisSingleton.getInstance();

  private constructor() {}

  public static getInstance(): Cache {
    if (!Cache.instance) {
      Cache.instance = new Cache();
    }
    return Cache.instance;
  }

  // ---------------- GET ----------------
  public async get(key: string): Promise<string | null> {
    try {
      return await this.client.get(key);
    } catch (error) {
      console.error(`Redis GET error for key: ${key}`, error);
      return null; // fail-safe
    }
  }

  // ---------------- SET ----------------
  public async set(key: string, value: string): Promise<boolean> {
    try {
      await this.client.set(key, value);
      return true;
    } catch (error) {
      console.error(`Redis SET error for key: ${key}`, error);
      return false;
    }
  }

  // ---------------- SETEX (with TTL) ----------------
  public async setEx(key: string, value: string, ttlSeconds: number): Promise<boolean> {
    try {
      await this.client.setEx(key, ttlSeconds, value);
      return true;
    } catch (error) {
      console.error(`Redis SETEX error for key: ${key}`, error);
      return false;
    }
  }

  // ---------------- DELETE ----------------
  public async del(key: string): Promise<boolean> {
    try {
      await this.client.del(key);
      return true;
    } catch (error) {
      console.error(`Redis DEL error for key: ${key}`, error);
      return false;
    }
  }

  // ---------------- JSON Helpers ----------------
  public async getJson<T>(key: string): Promise<T | null> {
    try {
      const data = await this.client.get(key);
      return data ? (JSON.parse(data) as T) : null;
    } catch (error) {
      console.error(`Redis GET JSON error for key: ${key}`, error);
      return null;
    }
  }

  public async setJson(key: string, value: unknown, ttlSeconds?: number): Promise<boolean> {
    try {
      const serialized = JSON.stringify(value);

      if (ttlSeconds) {
        await this.client.setEx(key, ttlSeconds, serialized);
      } else {
        await this.client.set(key, serialized);
      }

      return true;
    } catch (error) {
      console.error(`Redis SET JSON error for key: ${key}`, error);
      return false;
    }
  }
}

