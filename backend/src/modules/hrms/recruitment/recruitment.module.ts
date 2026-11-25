import { Module } from '@nestjs/common';
import { AuditModule } from '@/core/audit';
import { PrismaModule } from '@/core/prisma';
import { RecruitmentController } from './recruitment.controller';
import { RecruitmentRepository } from './recruitment.repository';
import { RecruitmentService } from './recruitment.service';

@Module({
  imports: [PrismaModule, AuditModule],
  controllers: [RecruitmentController],
  providers: [RecruitmentService, RecruitmentRepository],
  exports: [RecruitmentService, RecruitmentRepository],
})
export class RecruitmentModule {}
