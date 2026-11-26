import { Module } from '@nestjs/common';
import { AuditModule } from '@/core/audit';
import { PrismaModule } from '@/core/prisma';
import { PerformanceController } from './performance.controller';
import { PerformanceRepository } from './performance.repository';
import { PerformanceService } from './performance.service';

@Module({
  imports: [PrismaModule, AuditModule],
  controllers: [PerformanceController],
  providers: [PerformanceService, PerformanceRepository],
  exports: [PerformanceService, PerformanceRepository],
})
export class PerformanceModule {}
