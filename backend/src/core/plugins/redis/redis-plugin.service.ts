import { Injectable, Logger, OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisPluginService implements OnApplicationShutdown {
  private readonly logger = new Logger(RedisPluginService.name);
  private client: Redis | null = null;
  private isEnabled = false;

  constructor(private readonly configService: ConfigService) {
    this.isEnabled =
      this.configService.get<boolean>('redis.enabled') ||
      process.env['REDIS_ENABLED'] === 'true' ||
      false;

    const redisUrl = this.configService.get<string>('redis.url') || process.env['REDIS_URL'];

    if (this.isEnabled && redisUrl) {
      try {
        this.client = new Redis(redisUrl, {
          lazyConnect: true,
          maxRetriesPerRequest: 1,
          enableOfflineQueue: false,
        });

        this.client.on('error', (err) => {
          this.logger.debug(`Redis plugin error: ${err.message}`);
        });

        this.client.connect().catch((err) => {
          this.logger.warn(`Redis plugin connection failed: ${err.message}`);
          this.client = null;
        });

        this.logger.log('Redis plugin initialized and active');
      } catch (err) {
        this.logger.warn(`Redis plugin failed to initialize: ${(err as Error).message}`);
        this.client = null;
      }
    } else {
      this.logger.debug('Redis plugin is disabled (running in memory/direct DB mode)');
    }
  }

  /**
   * Check if Redis plugin is enabled and connected.
   */
  isAvailable(): boolean {
    return this.isEnabled && this.client !== null;
  }

  /**
   * Get value from cache. Returns null if disabled or key missing.
   */
  async get(key: string): Promise<string | null> {
    if (!this.isAvailable() || !this.client) return null;
    try {
      return await this.client.get(key);
    } catch {
      return null;
    }
  }

  /**
   * Set value in cache. No-op if disabled.
   */
  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (!this.isAvailable() || !this.client) return;
    try {
      if (ttlSeconds) {
        await this.client.setex(key, ttlSeconds, value);
      } else {
        await this.client.set(key, value);
      }
    } catch (err) {
      this.logger.debug(`Redis set error: ${(err as Error).message}`);
    }
  }

  /**
   * Delete key from cache. No-op if disabled.
   */
  async del(key: string): Promise<void> {
    if (!this.isAvailable() || !this.client) return;
    try {
      await this.client.del(key);
    } catch (err) {
      this.logger.debug(`Redis del error: ${(err as Error).message}`);
    }
  }

  /**
   * Health ping. Returns true if healthy or false if unreachable/disabled.
   */
  async ping(): Promise<boolean> {
    if (!this.isAvailable() || !this.client) return false;
    try {
      const res = await this.client.ping();
      return res === 'PONG';
    } catch {
      return false;
    }
  }

  async onApplicationShutdown(): Promise<void> {
    if (this.client) {
      try {
        await this.client.quit();
      } catch {
        // ignore disconnect errors on shutdown
      }
    }
  }
}
