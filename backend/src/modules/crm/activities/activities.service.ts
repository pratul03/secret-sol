import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditService } from '@/core/audit/audit.service';
import { buildPaginatedResponse } from '@/core/common/utils';
import { ActivitiesRepository } from './activities.repository';
import { CreateCrmActivityDto, QueryCrmActivityDto } from './dto';

@Injectable()
export class ActivitiesService {
  constructor(
    private readonly repository: ActivitiesRepository,
    private readonly auditService: AuditService,
  ) {}

  async createActivity(
    companyId: string,
    dto: CreateCrmActivityDto,
    actor?: { id?: string; email?: string },
  ) {
    const activity = await this.repository.createActivity(companyId, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'crm.activity.recorded',
      entity: 'crm_activity',
      entityId: activity.id,
      after: { type: activity.activityType, subject: activity.subject },
    });

    return activity;
  }

  async listActivities(companyId: string, query: QueryCrmActivityDto) {
    const { total, data } = await this.repository.listActivities(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  async markCompleted(companyId: string, id: string) {
    const activity = await this.repository.findActivityById(companyId, id);
    if (!activity) throw new NotFoundException(`Activity ${id} not found`);
    return this.repository.markCompleted(companyId, id);
  }
}
