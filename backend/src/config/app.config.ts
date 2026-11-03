import { registerAs } from '@nestjs/config';

export const appConfig = registerAs('app', () => ({
  port: parseInt(process.env['PORT'] ?? '4000', 10),
  nodeEnv: process.env['NODE_ENV'] ?? 'development',
  appUrl: process.env['APP_URL'] ?? '',
  apiUrl: process.env['API_URL'] ?? '',
  cookieDomain: process.env['COOKIE_DOMAIN'] ?? 'localhost',
  corsOrigins: [process.env['APP_URL'] ?? 'http://localhost:3000'],
  logLevel: (process.env['LOG_LEVEL'] ?? 'info') as 'trace' | 'debug' | 'info' | 'warn' | 'error',
  swaggerEnabled: process.env['SWAGGER_ENABLED'] !== 'false',
  clientName: process.env['CLIENT_NAME'] ?? 'BizCore',
  defaultCurrency: process.env['DEFAULT_CURRENCY'] ?? 'INR',
  defaultTimezone: process.env['DEFAULT_TIMEZONE'] ?? 'Asia/Kolkata',
}));

export type AppConfig = ReturnType<typeof appConfig>;
