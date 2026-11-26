import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import {
  CreateCycleDto,
  CreateReviewDto,
  QueryReviewDto,
  UpdateProbationDto,
  UpdateReviewDto,
} from './dto';

@Injectable()
export class PerformanceRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  // --- Cycles ---
  async createCycle(companyId: string, dto: CreateCycleDto) {
    return this.prisma.performanceCycle.create({
      data: {
        companyId,
        name: dto.name,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        status: 'ACTIVE',
      },
    });
  }

  async listCycles(companyId: string) {
    return this.prisma.performanceCycle.findMany({
      where: { companyId },
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { reviews: true } } },
    });
  }

  // --- Reviews ---
  async createReview(companyId: string, dto: CreateReviewDto) {
    return this.prisma.performanceReview.create({
      data: {
        companyId,
        cycleId: dto.cycleId,
        employeeId: dto.employeeId,
        selfRating: dto.selfRating !== undefined ? new Prisma.Decimal(dto.selfRating) : null,
        status: 'MANAGER_REVIEW',
      },
      include: { cycle: true },
    });
  }

  async listReviews(companyId: string, query: QueryReviewDto) {
    const where: Prisma.PerformanceReviewWhereInput = {
      companyId,
      ...(query.cycleId ? { cycleId: query.cycleId } : {}),
      ...(query.employeeId ? { employeeId: query.employeeId } : {}),
      ...(query.status ? { status: query.status } : {}),
    };

    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.performanceReview.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { cycle: true },
      }),
      this.prisma.performanceReview.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  async findReviewById(companyId: string, id: string) {
    return this.prisma.performanceReview.findFirst({
      where: { id, companyId },
      include: { cycle: true },
    });
  }

  async updateReview(companyId: string, id: string, dto: UpdateReviewDto) {
    return this.prisma.performanceReview.updateMany({
      where: { id, companyId },
      data: {
        ...(dto.managerRating !== undefined
          ? { managerRating: new Prisma.Decimal(dto.managerRating) }
          : {}),
        ...(dto.finalRating !== undefined
          ? { finalRating: new Prisma.Decimal(dto.finalRating) }
          : {}),
        ...(dto.comments !== undefined ? { comments: dto.comments } : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
      },
    });
  }

  // --- Probation ---
  async listProbations(companyId: string) {
    return this.prisma.probationReview.findMany({
      where: { companyId },
      orderBy: { dueDate: 'asc' },
    });
  }

  async updateProbation(companyId: string, id: string, dto: UpdateProbationDto) {
    return this.prisma.probationReview.updateMany({
      where: { id, companyId },
      data: {
        status: dto.status,
        managerComments: dto.managerComments,
        confirmedAt: dto.status === 'CONFIRMED' ? new Date() : null,
      },
    });
  }
}
