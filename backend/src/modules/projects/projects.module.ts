import { Module } from '@nestjs/common';
import { PrismaModule } from '@/core/prisma';
import { RbacModule } from '@/core/rbac';
import { CompanyModule } from '@/core/company';
import { AuditModule } from '@/core/audit';
import { EventsModule } from '@/core/events';
import { ProjectsRepository } from './projects.repository';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';

@Module({
  imports: [PrismaModule, RbacModule, CompanyModule, AuditModule, EventsModule],
  controllers: [ProjectsController],
  providers: [ProjectsRepository, ProjectsService],
  exports: [ProjectsRepository, ProjectsService],
})
export class ProjectsModule {}
