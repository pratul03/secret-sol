import { zg, Infer } from 'zgod-schema';

export const envSchema = zg.object({
  NODE_ENV: zg.defaulted(zg.enum(['development', 'test', 'production'] as const), 'development'),
  PORT: zg.defaulted(zg.coerce.number(), 4000),

  APP_URL: zg.string(),
  API_URL: zg.string(),
  COOKIE_DOMAIN: zg.string(),

  DATABASE_URL: zg.string({ minLength: 1 }),
  DATABASE_POOL_MIN: zg.defaulted(zg.coerce.number(), 2),
  DATABASE_POOL_MAX: zg.defaulted(zg.coerce.number(), 10),

  REDIS_ENABLED: zg.defaulted(zg.coerce.boolean(), false),
  REDIS_URL: zg.string().optional(),

  JWT_ACCESS_SECRET: zg.string({ minLength: 32 }),
  JWT_REFRESH_SECRET: zg.string({ minLength: 32 }),
  JWT_ACCESS_EXPIRY: zg.defaulted(zg.string(), '15m'),
  JWT_REFRESH_EXPIRY: zg.defaulted(zg.string(), '7d'),

  S3_BUCKET: zg.string().optional(),
  S3_REGION: zg.string().optional(),
  S3_ACCESS_KEY: zg.string().optional(),
  S3_SECRET_KEY: zg.string().optional(),

  SES_FROM: zg.string().optional(),
  SES_REGION: zg.string().optional(),

  EMAIL_PROVIDER: zg.defaulted(zg.enum(['smtp', 'ses', 'mock'] as const), 'smtp'),
  SMTP_HOST: zg.defaulted(zg.string(), 'smtp.gmail.com'),
  SMTP_PORT: zg.defaulted(zg.coerce.number(), 465),
  SMTP_SECURE: zg.defaulted(zg.coerce.boolean(), true),
  SMTP_USER: zg.string().optional(),
  SMTP_PASSWORD: zg.string().optional(),
  EMAIL_FROM: zg.string().optional(),

  ENABLE_ALL_FEATURES: zg.defaulted(zg.coerce.boolean(), true),
  FEATURE_CODES: zg.defaulted(
    zg.string(),
    '100,201,202,203,204,205,206,301,302,303,401,402,501,601,701,801,851,860,900,910,911,912',
  ),

  CLIENT_NAME: zg.string({ minLength: 1 }),
  DEFAULT_CURRENCY: zg.defaulted(zg.string(), 'INR'),
  DEFAULT_TIMEZONE: zg.defaulted(zg.string(), 'Asia/Kolkata'),

  SENTRY_DSN: zg.string().optional(),
  LOG_LEVEL: zg.defaulted(zg.enum(['trace', 'debug', 'info', 'warn', 'error'] as const), 'info'),

  SWAGGER_ENABLED: zg.defaulted(zg.coerce.boolean(), true),
});

export type EnvSchema = Infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): EnvSchema {
  const result = envSchema.safeParse(config);
  if (!result.success) {
    const formatted = result.issues.map((e) => `  ${e.path.join('.')}: ${e.message}`).join('\n');
    throw new Error(`Environment validation failed:\n${formatted}`);
  }
  return result.data as EnvSchema;
}
