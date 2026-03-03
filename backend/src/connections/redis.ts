// src/clients/redisClient.ts
import { createClient, RedisClientType } from "redis";

export class RedisSingleton {
  private static instance: RedisClientType | null = null;

  private constructor() {}

  public static getInstance(): RedisClientType {
    if (!RedisSingleton.instance) {
      RedisSingleton.instance = createClient({
        url: `redis://${process.env.REDIS_HOST || "localhost"}:${process.env.REDIS_PORT || 6379}`,
      });

      RedisSingleton.instance.on("connect", () => console.log("Redis connected"));
      RedisSingleton.instance.on("error", (err) => console.error("Redis error:", err));

      // Connect immediately
      RedisSingleton.instance.connect().catch((err) => console.error("Redis connect failed:", err));
    }

    return RedisSingleton.instance;
  }
}