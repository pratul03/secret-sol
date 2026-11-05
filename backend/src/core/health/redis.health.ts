import { Injectable } from '@nestjs/common';
import { HealthIndicator, HealthIndicatorResult, HealthCheckError } from '@nestjs/terminus';
import { RedisPluginService } from '@/core/plugins/redis/redis-plugin.service';

@Injectable()
export class RedisHealthIndicator extends HealthIndicator {
  constructor(private readonly redisPlugin: RedisPluginService) {
    super();
  }

  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    if (!this.redisPlugin.isAvailable()) {
      return this.getStatus(key, true, { status: 'disabled (plugin inactive)' });
    }

    const pong = await this.redisPlugin.ping();
    if (pong) {
      return this.getStatus(key, true, { status: 'up' });
    }

    throw new HealthCheckError(
      'Redis health check failed',
      this.getStatus(key, false, { status: 'down', message: 'Ping failed' }),
    );
  }
}
