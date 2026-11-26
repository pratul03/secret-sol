import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditService } from '@/core/audit/audit.service';
import {
  CreateCycleDto,
  CreateReviewDto,
  QueryReviewDto,
  UpdateProbationDto,
  UpdateReviewDto,
} from './dto';
import { PerformanceRepository } from './performance.repository';

@Injectable()
export class PerformanceService {
  constructor(
    private readonly repository: PerformanceRepository,
    private readonly auditService: AuditService,
  ) {}

  // --- Cycles ---
  async createCycle(
    companyId: string,
    dto: CreateCycleDto,
    actor?: { id?: string; email?: string },
  ) {
    const cycle = await this.repository.createCycle(companyId, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'performance.cycle.created',
      entity: 'performance_cycle',
      entityId: cycle.id,
      after: { name: cycle.name },
    });

    return cycle;
  }

  async listCycles(companyId: string) {
    return this.repository.listCycles(companyId);
  }

  // --- Reviews ---
  async createReview(companyId: string, dto: CreateReviewDto) {
    return this.repository.createReview(companyId, dto);
  }

  async listReviews(companyId: string, query: QueryReviewDto) {
    return this.repository.listReviews(companyId, query);
  }

  async updateReview(
    companyId: string,
    id: string,
    dto: UpdateReviewDto,
    actor?: { id?: string; email?: string },
  ) {
    const review = await this.repository.findReviewById(companyId, id);
    if (!review) throw new NotFoundException(`Performance review ${id} not found`);

    await this.repository.updateReview(companyId, id, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'performance.review.updated',
      entity: 'performance_review',
      entityId: id,
      after: { managerRating: dto.managerRating, finalRating: dto.finalRating },
    });

    return this.repository.findReviewById(companyId, id);
  }

  // --- Probation ---
  async listProbations(companyId: string) {
    return this.repository.listProbations(companyId);
  }

  async updateProbation(companyId: string, id: string, dto: UpdateProbationDto) {
    await this.repository.updateProbation(companyId, id, dto);
    return { id, status: dto.status };
  }
}
