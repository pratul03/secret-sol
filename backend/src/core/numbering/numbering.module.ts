import { Module } from '@nestjs/common';
import { PrismaModule } from '@/core/prisma';
import { NumberingService } from './numbering.service';

@Module({
  imports: [PrismaModule],
  providers: [NumberingService],
  exports: [NumberingService],
})
export class NumberingModule {}
