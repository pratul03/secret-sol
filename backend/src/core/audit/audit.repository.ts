import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/core/prisma/prisma.service';
import {
  parsePagination,
  buildPaginatedResponse,
  PaginationOptions,
} from '@/core/common/utils/pagination.util';
import { PaginatedResponseDto } from '@/core/common/dto/paginated-response.dto';

export interface AuditQueryFilters extends PaginationOptions {
  entity?: string;
  entityId?: string;
  actorId?: string;
  action?: string;
  fromDate?: Date;
  toDate?: Date;
}

@Injectable()
export class AuditRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    companyId: string,
    filters: AuditQueryFilters,
  ): Promise<PaginatedResponseDto<unknown>> {
    const { skip, take, page, pageSize } = parsePagination(filters);

    const where: Record<string, unknown> = {
      companyId,
      ...(filters.entity && { entity: filters.entity }),
      ...(filters.entityId && { entityId: filters.entityId }),
      ...(filters.actorId && { actorId: filters.actorId }),
      ...(filters.action && { action: filters.action }),
      ...(filters.fromDate || filters.toDate
        ? {
            createdAt: {
              ...(filters.fromDate && { gte: filters.fromDate }),
              ...(filters.toDate && { lte: filters.toDate }),
            },
          }
        : {}),
    };

    const [total, data] = await Promise.all([
      this.prisma.auditLog.count({ where }),
      this.prisma.auditLog.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return buildPaginatedResponse(data, total, page, pageSize);
  }
}
