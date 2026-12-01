import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';

import { AppModule } from './app.module';
import { AppLogger } from './core/logger/logger.service';
import { GlobalExceptionFilter } from './core/common/filters/global-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  const configService = app.get(ConfigService);
  const logger = app.get(AppLogger);

  // Set custom Pino logger
  app.useLogger(logger);

  // Enable graceful termination hooks (Prisma, Redis, HTTP)
  app.enableShutdownHooks();

  // Security Middleware
  app.use(
    helmet({
      contentSecurityPolicy: process.env['NODE_ENV'] === 'production' ? undefined : false,
      crossOriginEmbedderPolicy: false,
    }),
  );
  app.use(cookieParser());

  // CORS Configuration
  const appUrl = configService.get<string>('app.appUrl') || 'http://localhost:3000';
  const corsOrigins = configService.get<string[]>('app.corsOrigins') || [appUrl];

  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'X-Company-Id',
      'X-Trace-Id',
    ],
  });

  // Global Exception Filter
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Global DTO Validation Pipe (whitelist unknown properties & transform types)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );

  // Swagger Documentation Setup
  const swaggerEnabled = configService.get<boolean>('app.swaggerEnabled') ?? true;
  if (swaggerEnabled) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('solERP API')
      .setDescription('Modular monolithic REST API for solERP ERP, CRM, HRMS, and Field Service')
      .setVersion('1.0.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Provide JWT access token in Authorization header',
        },
        'bearer',
      )
      .addCookieAuth('access_token', {
        type: 'apiKey',
        in: 'cookie',
        name: 'access_token',
        description: 'httpOnly access token cookie',
      })
      .addTag('Health', 'Liveness and readiness endpoints')
      .addTag('RBAC', 'Roles, permissions and user authorization')
      .addTag('Audit', 'Immutable activity audit trail')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document, {
      swaggerOptions: {
        persistAuthorization: true,
      },
    });
    logger.log('Swagger documentation configured at /api/docs');
  }

  const port = configService.get<number>('app.port') || 4000;
  await app.listen(port);

  logger.log(`🚀 solERP backend running on: http://localhost:${port}`);
  logger.log(`📚 Swagger documentation at: http://localhost:${port}/api/docs`);
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Fatal bootstrap error:', err);
  process.exit(1);
});
