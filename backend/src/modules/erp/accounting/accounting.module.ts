import { Module } from '@nestjs/common';
import { AuditModule } from '@/core/audit';
import { EventsModule } from '@/core/events';
import { PrismaModule } from '@/core/prisma';
import { AccountingController } from './accounting.controller';
import { AccountingEventListener } from './accounting.listener';
import { AccountingRepository } from './accounting.repository';
import { AccountingService } from './accounting.service';

@Module({
  imports: [PrismaModule, AuditModule, EventsModule],
  controllers: [AccountingController],
  providers: [AccountingRepository, AccountingService, AccountingEventListener],
  exports: [AccountingRepository, AccountingService],
})
export class AccountingModule {}
