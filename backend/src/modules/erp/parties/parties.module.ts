import { Module } from '@nestjs/common';
import { AuditModule } from '@/core/audit';
import { EventsModule } from '@/core/events';
import { PrismaModule } from '@/core/prisma';
import { PartiesController } from './parties.controller';
import { PartiesRepository } from './parties.repository';
import { PartiesService } from './parties.service';
import { TaxesController } from './taxes.controller';

@Module({
  imports: [PrismaModule, AuditModule, EventsModule],
  controllers: [PartiesController, TaxesController],
  providers: [PartiesService, PartiesRepository],
  exports: [PartiesService, PartiesRepository],
})
export class PartiesModule {}
