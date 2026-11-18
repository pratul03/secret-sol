import { Module } from '@nestjs/common';
import { AuditModule } from '@/core/audit';
import { EventsModule } from '@/core/events';
import { PrismaModule } from '@/core/prisma';
import { LogisticsController } from './logistics.controller';
import { LogisticsRepository } from './logistics.repository';
import { LogisticsService } from './logistics.service';

@Module({
  imports: [PrismaModule, AuditModule, EventsModule],
  controllers: [LogisticsController],
  providers: [LogisticsService, LogisticsRepository],
  exports: [LogisticsService, LogisticsRepository],
})
export class LogisticsModule {}
