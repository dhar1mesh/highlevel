import { v4 as uuidv4 } from "uuid";
import { RedisSingleton } from "../connections/redis.ts";

export class RedisDistributedLock {
    private static instance: RedisDistributedLock;
    private client = RedisSingleton.getInstance();

    private constructor() { }

    public static getInstance(): RedisDistributedLock {
        if (!RedisDistributedLock.instance) {
            RedisDistributedLock.instance = new RedisDistributedLock();
        }
        return RedisDistributedLock.instance;
    }

    // Acquire lock
    public async acquire(
        key: string,
        ttlMs: number
    ): Promise<string | null> {
        try {
            const lockValue = uuidv4();

            const result = await this.client.set(key, lockValue, {
                NX: true,   // Only set if not exists
                PX: ttlMs,  // Expire in milliseconds
            });

            return result === "OK" ? lockValue : null;

        } catch (error) {
            console.error(`Redis LOCK error for key: ${key}`, error);
            return null;
        }
    }

    // Retry logic
    public async acquireWithRetry(
        key: string,
        ttlMs: number,
        retries = 5,
        delayMs = 100
    ): Promise<string | null> {
        try {
            for (let i = 0; i < retries; i++) {
                const lock = await this.acquire(key, ttlMs);
                if (lock) return lock;

                await new Promise(res => setTimeout(res, delayMs));
            }

            return null;
        } catch (error) {
            console.error(`Error in acquireWithRetry for key: ${key}`, error);
            return null;
        }
    }

    // Safe release
    public async release(
        key: string,
        lockValue: string
    ): Promise<boolean> {
        try {
            const script = `
        if redis.call("get", KEYS[1]) == ARGV[1]
        then
          return redis.call("del", KEYS[1])
        else
          return 0
        end
      `;

            const result = await this.client.eval(script, {
                keys: [key],
                arguments: [lockValue],
            });

            return result === 1;

        } catch (error) {
            console.error(`Redis UNLOCK error for key: ${key}`, error);
            return false;
        }
    }
}