import { Inject, Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from './redis.constant';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);

  constructor(
    @Inject(REDIS_CLIENT)
    private readonly redis: Redis,
  ) {
    this.logger.log('RedisService initialized');
  }

  async onModuleDestroy() {
    await this.redis.quit();
  }

  /* -------------------------------------------------------------------------- */
  /*                                   Basic                                    */
  /* -------------------------------------------------------------------------- */

  async get<T = string>(key: string): Promise<T | null> {
    const value = await this.redis.get(key);

    if (value === null) {
      return null;
    }

    try {
      return JSON.parse(value) as T;
    } catch {
      return value as T;
    }
  }

  async set(key: string, value: unknown, ttlInSeconds?: number): Promise<'OK'> {
    const serialized =
      typeof value === 'string' ? value : JSON.stringify(value);

    if (ttlInSeconds) {
      return await this.redis.set(key, serialized, 'EX', ttlInSeconds);
    }

    return await this.redis.set(key, serialized);
  }

  async del(...keys: string[]): Promise<number> {
    return await this.redis.del(...keys);
  }

  async exists(key: string): Promise<boolean> {
    return (await this.redis.exists(key)) === 1;
  }

  async expire(key: string, ttlInSeconds: number): Promise<boolean> {
    return (await this.redis.expire(key, ttlInSeconds)) === 1;
  }

  async ttl(key: string): Promise<number> {
    return await this.redis.ttl(key);
  }

  async increment(key: string): Promise<number> {
    return await this.redis.incr(key);
  }

  async decrement(key: string): Promise<number> {
    return await this.redis.decr(key);
  }

  async flush(): Promise<'OK'> {
    return await this.redis.flushdb();
  }

  /* -------------------------------------------------------------------------- */
  /*                                    Hash                                    */
  /* -------------------------------------------------------------------------- */

  async hGet<T = string>(key: string, field: string): Promise<T | null> {
    const value = await this.redis.hget(key, field);

    if (value === null) {
      return null;
    }

    try {
      return JSON.parse(value) as T;
    } catch {
      return value as T;
    }
  }

  async hSet(key: string, field: string, value: unknown): Promise<number> {
    const serialized =
      typeof value === 'string' ? value : JSON.stringify(value);

    return await this.redis.hset(key, field, serialized);
  }

  async hDel(key: string, ...fields: string[]): Promise<number> {
    return await this.redis.hdel(key, ...fields);
  }

  async hGetAll<T = Record<string, unknown>>(key: string): Promise<T> {
    const result = await this.redis.hgetall(key);

    const parsed: Record<string, unknown> = {};

    for (const [field, value] of Object.entries(result)) {
      try {
        parsed[field] = JSON.parse(value);
      } catch {
        parsed[field] = value;
      }
    }

    return parsed as T;
  }

  /* -------------------------------------------------------------------------- */
  /*                                    List                                    */
  /* -------------------------------------------------------------------------- */

  async lPush(key: string, value: unknown): Promise<number> {
    return await this.redis.lpush(
      key,
      typeof value === 'string' ? value : JSON.stringify(value),
    );
  }

  async rPush(key: string, value: unknown): Promise<number> {
    return await this.redis.rpush(
      key,
      typeof value === 'string' ? value : JSON.stringify(value),
    );
  }

  async lPop<T = string>(key: string): Promise<T | null> {
    const value = await this.redis.lpop(key);

    if (!value) {
      return null;
    }

    try {
      return JSON.parse(value) as T;
    } catch {
      return value as T;
    }
  }

  async rPop<T = string>(key: string): Promise<T | null> {
    const value = await this.redis.rpop(key);

    if (!value) {
      return null;
    }

    try {
      return JSON.parse(value) as T;
    } catch {
      return value as T;
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                                     Set                                    */
  /* -------------------------------------------------------------------------- */

  async sAdd(key: string, ...members: string[]): Promise<number> {
    return await this.redis.sadd(key, ...members);
  }

  async sMembers(key: string): Promise<string[]> {
    return await this.redis.smembers(key);
  }

  async sRem(key: string, ...members: string[]): Promise<number> {
    return await this.redis.srem(key, ...members);
  }

  /* -------------------------------------------------------------------------- */
  /*                                   Utility                                  */
  /* -------------------------------------------------------------------------- */

  async ping(): Promise<string> {
    return await this.redis.ping();
  }

  async keys(pattern: string): Promise<string[]> {
    return await this.redis.keys(pattern);
  }
}
