import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuditService } from '@/core/audit/audit.service';
import { buildPaginatedResponse } from '@/core/common/utils';
import { EventBusService, GenericDomainEvent } from '@/core/events';
import { ConvertLeadDto, CreateLeadDto, QueryLeadDto, UpdateLeadDto } from './dto';
import { LeadsRepository } from './leads.repository';

@Injectable()
export class LeadsService {
  constructor(
    private readonly repository: LeadsRepository,
    private readonly auditService: AuditService,
    private readonly eventBus: EventBusService,
  ) {}

  async createLead(companyId: string, dto: CreateLeadDto, actor?: { id?: string; email?: string }) {
    const existing = await this.repository.findLeadByNumber(companyId, dto.leadNumber);
    if (existing) {
      throw new ConflictException(`Lead with number "${dto.leadNumber}" already exists`);
    }

    const lead = await this.repository.createLead(companyId, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'crm.lead.created',
      entity: 'lead',
      entityId: lead.id,
      after: {
        leadNumber: lead.leadNumber,
        name: `${lead.firstName} ${lead.lastName || ''}`.trim(),
        companyName: lead.companyName,
      },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'crm.lead.created',
        companyId,
        aggregateId: lead.id,
        aggregateType: 'lead',
        payload: {
          leadNumber: lead.leadNumber,
          source: lead.source,
          name: `${lead.firstName} ${lead.lastName || ''}`.trim(),
        },
      }),
    );

    return lead;
  }

  async getLeadById(companyId: string, id: string) {
    const lead = await this.repository.findLeadById(companyId, id);
    if (!lead) throw new NotFoundException(`Lead ${id} not found`);
    return lead;
  }

  async listLeads(companyId: string, query: QueryLeadDto) {
    const { total, data } = await this.repository.listLeads(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  async updateLead(
    companyId: string,
    id: string,
    dto: UpdateLeadDto,
    actor?: { id?: string; email?: string },
  ) {
    const before = await this.getLeadById(companyId, id);

    if (dto.leadNumber && dto.leadNumber !== before.leadNumber) {
      const duplicate = await this.repository.findLeadByNumber(companyId, dto.leadNumber);
      if (duplicate && duplicate.id !== id) {
        throw new ConflictException(`Lead with number "${dto.leadNumber}" already exists`);
      }
    }

    const updated = await this.repository.updateLead(companyId, id, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'crm.lead.updated',
      entity: 'lead',
      entityId: id,
      before: { status: before.status, score: before.score },
      after: { status: updated.status, score: updated.score },
    });

    return updated;
  }

  async deleteLead(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const lead = await this.getLeadById(companyId, id);
    await this.repository.softDeleteLead(companyId, id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'crm.lead.deleted',
      entity: 'lead',
      entityId: id,
      before: { leadNumber: lead.leadNumber },
    });

    return { success: true, message: `Lead ${lead.leadNumber} removed` };
  }

  async convertLead(
    companyId: string,
    id: string,
    dto: ConvertLeadDto,
    actor?: { id?: string; email?: string },
  ) {
    const lead = await this.getLeadById(companyId, id);
    if (lead.status === 'CONVERTED') {
      throw new BadRequestException('Lead has already been converted');
    }

    const result = await this.repository.convertLead(companyId, id, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'crm.lead.converted',
      entity: 'lead',
      entityId: id,
      after: {
        partyId: result.partyId,
        contactId: result.contactId,
        dealId: result.dealId,
      },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'crm.lead.converted',
        companyId,
        aggregateId: id,
        aggregateType: 'lead',
        payload: {
          leadNumber: lead.leadNumber,
          partyId: result.partyId,
          dealId: result.dealId,
        },
      }),
    );

    return result;
  }
}
