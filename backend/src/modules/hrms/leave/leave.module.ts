import { Module } from '@nestjs/common';
import { AuditModule } from '@/core/audit';
import { EventsModule } from '@/core/events';
import { PrismaModule } from '@/core/prisma';
import { LeaveController } from './leave.controller';
import { LeaveRepository } from './leave.repository';
import { LeaveService } from './leave.service';

@Module({
  imports: [PrismaModule, AuditModule, EventsModule],
  controllers: [LeaveController],
  providers: [LeaveService, LeaveRepository],
  exports: [LeaveService, LeaveRepository],
})
export class LeaveModule {}
