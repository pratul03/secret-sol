import { Module } from '@nestjs/common';
import { AuditModule } from '@/core/audit';
import { PrismaModule } from '@/core/prisma';
import { ShiftsController } from './shifts.controller';
import { ShiftsRepository } from './shifts.repository';
import { ShiftsService } from './shifts.service';

@Module({
  imports: [PrismaModule, AuditModule],
  controllers: [ShiftsController],
  providers: [ShiftsService, ShiftsRepository],
  exports: [ShiftsService, ShiftsRepository],
})
export class ShiftsModule {}
