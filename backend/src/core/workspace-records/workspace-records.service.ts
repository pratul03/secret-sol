import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '@/core/prisma';
import { CreateWorkspaceRecordDto, UpdateWorkspaceRecordDto } from './workspace-records.dto';

@Injectable()
export class WorkspaceRecordsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(companyId: string, moduleKey: string, search?: string, status?: string) {
    const where: Prisma.WorkspaceRecordWhereInput = {
      companyId,
      moduleKey,
      deletedAt: null,
      ...(status && status !== 'ALL' ? { status } : {}),
      ...(search
        ? {
            OR: [
              { code: { contains: search, mode: 'insensitive' } },
              { title: { contains: search, mode: 'insensitive' } },
              { owner: { contains: search, mode: 'insensitive' } },
              { meta: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    return this.prisma.workspaceRecord.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(
    companyId: string,
    moduleKey: string,
    dto: CreateWorkspaceRecordDto,
    userId?: string,
  ) {
    const count = await this.prisma.workspaceRecord.count({
      where: { companyId, moduleKey },
    });
    const prefix = moduleKey
      .replace(/[^a-zA-Z]/g, '')
      .slice(0, 3)
      .toUpperCase() || 'REC';
    const code = dto.code?.trim() || `${prefix}-2026-${String(count + 101)}`;

    return this.prisma.workspaceRecord.create({
      data: {
        companyId,
        moduleKey,
        code,
        title: dto.title.trim(),
        owner: dto.owner.trim(),
        meta: dto.meta?.trim() || '',
        status: dto.status?.trim() || 'ACTIVE',
        notes: dto.notes?.trim() || null,
        payload: (dto.payload ?? {}) as Prisma.InputJsonValue,
        createdBy: userId ?? null,
      },
    });
  }

  async update(
    companyId: string,
    moduleKey: string,
    id: string,
    dto: UpdateWorkspaceRecordDto,
    userId?: string,
  ) {
    const existing = await this.prisma.workspaceRecord.findFirst({
      where: { id, companyId, moduleKey, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException(`Record ${id} not found in ${moduleKey}`);
    }

    return this.prisma.workspaceRecord.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.owner !== undefined ? { owner: dto.owner.trim() } : {}),
        ...(dto.meta !== undefined ? { meta: dto.meta.trim() } : {}),
        ...(dto.status !== undefined ? { status: dto.status.trim() } : {}),
        ...(dto.notes !== undefined ? { notes: dto.notes.trim() } : {}),
        ...(dto.payload !== undefined
          ? { payload: dto.payload as Prisma.InputJsonValue }
          : {}),
        updatedBy: userId ?? null,
      },
    });
  }

  async remove(companyId: string, moduleKey: string, id: string, userId?: string) {
    const existing = await this.prisma.workspaceRecord.findFirst({
      where: { id, companyId, moduleKey, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException(`Record ${id} not found in ${moduleKey}`);
    }

    await this.prisma.workspaceRecord.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        updatedBy: userId ?? null,
      },
    });

    return { deleted: true, id };
  }
}
