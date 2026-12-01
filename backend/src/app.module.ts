import { Module } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';

import { AppConfigModule } from '@/config/config.module';
import { LoggerModule, LoggingInterceptor } from '@/core/logger';
import { PrismaModule } from '@/core/prisma';
import { CompanyModule } from '@/core/company';
import { RbacModule, JwtAuthGuard, FeatureGuard, PermissionGuard } from '@/core/rbac';
import { AuditModule } from '@/core/audit';
import { EventsModule } from '@/core/events';
import { JobsModule } from '@/core/jobs';
import { HealthModule } from '@/core/health';
import { AuthModule } from '@/core/auth';
import { StorageModule } from '@/core/storage';
import { NumberingModule } from '@/core/numbering';
import { PdfModule } from '@/core/pdf';
import { EmailModule } from '@/core/email';
import { RedisPluginModule } from '@/core/plugins/redis';
import { AskModule } from '@/core/ask';
import { WorkspaceRecordsModule } from '@/core/workspace-records/workspace-records.module';
import { ErpModule } from '@/modules/erp';
import { HrmsModule } from '@/modules/hrms';
import { CrmModule } from '@/modules/crm';
import { AnalyticsModule } from '@/modules/analytics';
import { ProjectsModule } from '@/modules/projects';
import { FieldServiceModule } from '@/modules/field-service/field-service.module';

@Module({
  imports: [
    // Configuration & Core Services
    AppConfigModule,
    LoggerModule,
    PrismaModule,
    RedisPluginModule,
    CompanyModule,
    AuthModule,
    RbacModule,
    AuditModule,
    EventsModule,
    JobsModule,
    HealthModule,
    StorageModule,
    NumberingModule,
    PdfModule,
    EmailModule,
    AskModule,
    WorkspaceRecordsModule,

    // ERP Subsystems
    ErpModule,

    // HRMS Subsystems
    HrmsModule,

    // CRM Subsystems
    CrmModule,

    // Projects & Analytics Subsystems
    ProjectsModule,
    AnalyticsModule,
    FieldServiceModule,

    // Rate Limiting (120 req / min default)
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 120,
      },
    ]),
  ],
  providers: [
    // Global Interceptor: Structured HTTP request/response logging
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    // Global Guards Chain:
    // 1. Authenticate JWT (httpOnly cookie or Bearer header)
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    // 2. Enforce Numeric Feature Code Licensing
    {
      provide: APP_GUARD,
      useClass: FeatureGuard,
    },
    // 3. Enforce Fine-grained RBAC Permissions
    {
      provide: APP_GUARD,
      useClass: PermissionGuard,
    },
    // 4. Rate Limiting Throttler
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
