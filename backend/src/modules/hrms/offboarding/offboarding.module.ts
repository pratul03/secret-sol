import { Module } from '@nestjs/common';
import { AuditModule } from '@/core/audit';
import { PrismaModule } from '@/core/prisma';
import { OffboardingController } from './offboarding.controller';
import { OffboardingRepository } from './offboarding.repository';
import { OffboardingService } from './offboarding.service';

@Module({
  imports: [PrismaModule, AuditModule],
  controllers: [OffboardingController],
  providers: [OffboardingService, OffboardingRepository],
  exports: [OffboardingService, OffboardingRepository],
})
export class OffboardingModule {}
