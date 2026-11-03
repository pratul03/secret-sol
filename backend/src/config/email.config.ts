import { registerAs } from '@nestjs/config';

export const emailConfig = registerAs('email', () => ({
  provider: (process.env.EMAIL_PROVIDER as 'smtp' | 'ses' | 'mock') || 'smtp',
  smtp: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '465', 10),
    secure: process.env.SMTP_SECURE === 'true' || process.env.SMTP_SECURE === '1',
    user: process.env.SMTP_USER || '',
    password: (process.env.SMTP_PASSWORD || '').replace(/\s+/g, ''),
  },
  ses: {
    region: process.env.SES_REGION || process.env.S3_REGION || 'ap-south-1',
    from: process.env.SES_FROM || '',
    accessKey: process.env.S3_ACCESS_KEY || '',
    secretKey: process.env.S3_SECRET_KEY || '',
  },
  from: process.env.EMAIL_FROM || process.env.SMTP_USER || 'noreply@bizcore.io',
}));
