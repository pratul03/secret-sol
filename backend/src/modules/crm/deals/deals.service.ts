import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AuditService } from '@/core/audit/audit.service';
import { buildPaginatedResponse } from '@/core/common/utils';
import { EventBusService, GenericDomainEvent } from '@/core/events';
import { CreateDealDto, QueryDealDto, UpdateDealDto, UpdateDealStageDto } from './dto';
import { DealsRepository } from './deals.repository';

@Injectable()
export class DealsService {
  constructor(
    private readonly repository: DealsRepository,
    private readonly auditService: AuditService,
    private readonly eventBus: EventBusService,
  ) {}

  async createDeal(companyId: string, dto: CreateDealDto, actor?: { id?: string; email?: string }) {
    const existing = await this.repository.findDealByNumber(companyId, dto.dealNumber);
    if (existing) {
      throw new ConflictException(`Deal with number "${dto.dealNumber}" already exists`);
    }

    const deal = await this.repository.createDeal(companyId, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'crm.deal.created',
      entity: 'deal',
      entityId: deal.id,
      after: {
        dealNumber: deal.dealNumber,
        title: deal.title,
        amount: deal.amount,
        stage: deal.stage,
      },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'crm.deal.created',
        companyId,
        aggregateId: deal.id,
        aggregateType: 'deal',
        payload: {
          dealNumber: deal.dealNumber,
          title: deal.title,
          amount: Number(deal.amount),
          stage: deal.stage,
        },
      }),
    );

    return deal;
  }

  async getDealById(companyId: string, id: string) {
    const deal = await this.repository.findDealById(companyId, id);
    if (!deal) throw new NotFoundException(`Deal ${id} not found`);
    return deal;
  }

  async listDeals(companyId: string, query: QueryDealDto) {
    const { total, data } = await this.repository.listDeals(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  async updateDeal(
    companyId: string,
    id: string,
    dto: UpdateDealDto,
    actor?: { id?: string; email?: string },
  ) {
    const before = await this.getDealById(companyId, id);

    if (dto.dealNumber && dto.dealNumber !== before.dealNumber) {
      const duplicate = await this.repository.findDealByNumber(companyId, dto.dealNumber);
      if (duplicate && duplicate.id !== id) {
        throw new ConflictException(`Deal with number "${dto.dealNumber}" already exists`);
      }
    }

    const updated = await this.repository.updateDeal(companyId, id, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'crm.deal.updated',
      entity: 'deal',
      entityId: id,
      before: { stage: before.stage, amount: before.amount },
      after: { stage: updated.stage, amount: updated.amount },
    });

    return updated;
  }

  async updateStage(
    companyId: string,
    id: string,
    dto: UpdateDealStageDto,
    actor?: { id?: string; email?: string },
  ) {
    const before = await this.getDealById(companyId, id);
    const updated = await this.repository.updateStage(companyId, id, dto.stage, dto.lostReason);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'crm.deal.stage_changed',
      entity: 'deal',
      entityId: id,
      before: { stage: before.stage },
      after: { stage: dto.stage, lostReason: dto.lostReason },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: dto.stage === 'CLOSED_WON' ? 'crm.deal.won' : 'crm.deal.stage_changed',
        companyId,
        aggregateId: id,
        aggregateType: 'deal',
        payload: {
          dealNumber: before.dealNumber,
          oldStage: before.stage,
          newStage: dto.stage,
          amount: Number(before.amount),
        },
      }),
    );

    return updated;
  }

  async deleteDeal(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const deal = await this.getDealById(companyId, id);
    await this.repository.softDeleteDeal(companyId, id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'crm.deal.deleted',
      entity: 'deal',
      entityId: id,
      before: { dealNumber: deal.dealNumber },
    });

    return { success: true, message: `Deal ${deal.dealNumber} removed` };
  }

  async getPipelineSummary(companyId: string) {
    return this.repository.getPipelineSummary(companyId);
  }
}
