import { registerAs } from '@nestjs/config';

export const s3Config = registerAs('s3', () => ({
  bucket: process.env['S3_BUCKET'],
  region: process.env['S3_REGION'],
  accessKey: process.env['S3_ACCESS_KEY'],
  secretKey: process.env['S3_SECRET_KEY'],
  sesFrom: process.env['SES_FROM'],
  sesRegion: process.env['SES_REGION'],
}));

export type S3Config = ReturnType<typeof s3Config>;
