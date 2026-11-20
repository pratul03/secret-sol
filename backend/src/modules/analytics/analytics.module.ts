import { Module } from '@nestjs/common';
import { PrismaModule } from '@/core/prisma';
import { RbacModule } from '@/core/rbac';
import { CompanyModule } from '@/core/company';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';

@Module({
  imports: [PrismaModule, RbacModule, CompanyModule],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
