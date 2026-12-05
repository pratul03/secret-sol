import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/core/prisma';
import {
  CreateWorkspaceRecordDto,
  UpdateWorkspaceRecordDto,
} from '@/core/workspace-records/workspace-records.dto';

@Injectable()
export class FieldServiceService {
  private readonly moduleKey = 'field_work_orders';

  constructor(private readonly prisma: PrismaService) {}

  async listWorkOrders(companyId: string) {
    return this.prisma.workspaceRecord.findMany({
      where: { companyId, moduleKey: this.moduleKey, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createWorkOrder(
    companyId: string,
    dto: CreateWorkspaceRecordDto,
    userId?: string,
  ) {
    const count = await this.prisma.workspaceRecord.count({
      where: { companyId, moduleKey: this.moduleKey },
    });
    const code = dto.code?.trim() || `WO-${1101 + count}`;

    return this.prisma.workspaceRecord.create({
      data: {
        companyId,
        moduleKey: this.moduleKey,
        code,
        title: dto.title.trim(),
        owner: dto.owner.trim(),
        meta: dto.meta?.trim() || '',
        status: dto.status?.trim() || 'SCHEDULED',
        notes: dto.notes?.trim() || null,
        createdBy: userId ?? null,
      },
    });
  }

  async updateWorkOrder(
    companyId: string,
    id: string,
    dto: UpdateWorkspaceRecordDto,
    userId?: string,
  ) {
    const existing = await this.prisma.workspaceRecord.findFirst({
      where: { id, companyId, moduleKey: this.moduleKey, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException(`Work order ${id} not found`);
    }

    return this.prisma.workspaceRecord.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.owner !== undefined ? { owner: dto.owner.trim() } : {}),
        ...(dto.meta !== undefined ? { meta: dto.meta.trim() } : {}),
        ...(dto.status !== undefined ? { status: dto.status.trim() } : {}),
        ...(dto.notes !== undefined ? { notes: dto.notes.trim() } : {}),
        updatedBy: userId ?? null,
      },
    });
  }

  async getSlaSummary(companyId: string) {
    const records = await this.prisma.workspaceRecord.findMany({
      where: { companyId, moduleKey: this.moduleKey, deletedAt: null },
      select: { status: true },
    });
    const totalVisits = records.length;
    const completed = records.filter((r) => r.status === 'COMPLETED').length;
    const inProgress = records.filter((r) => r.status === 'IN_PROGRESS').length;
    const scheduled = records.filter((r) => r.status === 'SCHEDULED').length;

    return {
      totalVisits,
      completed,
      inProgress,
      scheduled,
      slaCompliancePct: totalVisits === 0 ? 100 : Math.round((completed / totalVisits) * 1000) / 10,
    };
  }
}
