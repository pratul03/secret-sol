import { Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { validateEnv } from './env.schema';
import { appConfig } from './app.config';
import { databaseConfig } from './database.config';
import { jwtConfig } from './jwt.config';
import { redisConfig } from './redis.config';
import { s3Config } from './s3.config';
import { featureConfig } from './feature.config';
import { emailConfig } from './email.config';

@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local'],
      validate: validateEnv,
      load: [
        appConfig,
        databaseConfig,
        jwtConfig,
        redisConfig,
        s3Config,
        featureConfig,
        emailConfig,
      ],
    }),
  ],
  exports: [NestConfigModule],
})
export class AppConfigModule {}
export const ConfigModule = AppConfigModule;
