import { registerAs } from '@nestjs/config';

export const redisConfig = registerAs('redis', () => ({
  enabled: process.env['REDIS_ENABLED'] === 'true' || process.env['REDIS_ENABLED'] === '1',
  url: process.env['REDIS_URL'] || undefined,
}));

export type RedisConfig = ReturnType<typeof redisConfig>;
