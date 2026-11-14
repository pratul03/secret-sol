import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import { CreateCrmActivityDto, QueryCrmActivityDto } from './dto';

@Injectable()
export class ActivitiesRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  async createActivity(companyId: string, dto: CreateCrmActivityDto, performedById?: string) {
    return this.prisma.crmActivity.create({
      data: {
        companyId,
        activityType: dto.activityType,
        subject: dto.subject,
        description: dto.description,
        leadId: dto.leadId,
        dealId: dto.dealId,
        contactId: dto.contactId,
        dueAt: dto.dueAt ? new Date(dto.dueAt) : null,
        completedAt: dto.completedAt ? new Date(dto.completedAt) : null,
        performedById,
      },
    });
  }

  async findActivityById(companyId: string, id: string) {
    return this.prisma.crmActivity.findFirst({
      where: { id, companyId },
      include: { lead: true, deal: true, contact: true },
    });
  }

  async listActivities(companyId: string, query: QueryCrmActivityDto) {
    const where: Prisma.CrmActivityWhereInput = { companyId };
    if (query.activityType) where.activityType = query.activityType;
    if (query.leadId) where.leadId = query.leadId;
    if (query.dealId) where.dealId = query.dealId;
    if (query.contactId) where.contactId = query.contactId;

    const [total, data] = await Promise.all([
      this.prisma.crmActivity.count({ where }),
      this.prisma.crmActivity.findMany({
        where,
        skip: query.skip,
        take: query.take,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return { total, data };
  }

  async markCompleted(companyId: string, id: string) {
    return this.prisma.crmActivity.update({
      where: { id, companyId },
      data: { completedAt: new Date() },
    });
  }
}
