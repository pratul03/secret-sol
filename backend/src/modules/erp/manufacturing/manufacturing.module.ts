import { Module } from '@nestjs/common';
import { AuditModule } from '@/core/audit';
import { EventsModule } from '@/core/events';
import { PrismaModule } from '@/core/prisma';
import { ManufacturingController } from './manufacturing.controller';
import { ManufacturingRepository } from './manufacturing.repository';
import { ManufacturingService } from './manufacturing.service';

@Module({
  imports: [PrismaModule, AuditModule, EventsModule],
  controllers: [ManufacturingController],
  providers: [ManufacturingService, ManufacturingRepository],
  exports: [ManufacturingService, ManufacturingRepository],
})
export class ManufacturingModule {}
