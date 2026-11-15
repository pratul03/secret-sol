import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AuditService } from '@/core/audit/audit.service';
import { buildPaginatedResponse } from '@/core/common/utils';
import { EventBusService, GenericDomainEvent } from '@/core/events';
import {
  CreatePartyAddressDto,
  CreatePartyBankAccountDto,
  CreatePartyDto,
  CreateTaxRateDto,
  QueryPartyDto,
  UpdatePartyDto,
  UpdateTaxRateDto,
} from './dto';
import { PartiesRepository } from './parties.repository';

@Injectable()
export class PartiesService {
  constructor(
    private readonly repository: PartiesRepository,
    private readonly auditService: AuditService,
    private readonly eventBus: EventBusService,
  ) {}

  async createParty(
    companyId: string,
    dto: CreatePartyDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findPartyByCode(companyId, dto.code);
    if (existing) {
      throw new ConflictException(`Party with code "${dto.code}" already exists in this company`);
    }

    const party = await this.repository.createParty(companyId, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'party.created',
      entity: 'party',
      entityId: party.id,
      after: party as unknown as Record<string, unknown>,
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'party.created',
        companyId,
        aggregateId: party.id,
        aggregateType: 'party',
        payload: {
          code: party.code,
          name: party.name,
          isCustomer: party.isCustomer,
          isVendor: party.isVendor,
        },
      }),
    );

    return party;
  }

  async getPartyById(companyId: string, id: string) {
    const party = await this.repository.findPartyById(companyId, id);
    if (!party) {
      throw new NotFoundException(`Party with ID "${id}" not found`);
    }
    return party;
  }

  async listParties(companyId: string, query: QueryPartyDto) {
    const { total, data } = await this.repository.listParties(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  async updateParty(
    companyId: string,
    id: string,
    dto: UpdatePartyDto,
    actor?: { id?: string; email?: string },
  ) {
    const before = await this.getPartyById(companyId, id);

    if (dto.code && dto.code !== before.code) {
      const duplicate = await this.repository.findPartyByCode(companyId, dto.code);
      if (duplicate && duplicate.id !== id) {
        throw new ConflictException(`Party with code "${dto.code}" already exists`);
      }
    }

    const updated = await this.repository.updateParty(companyId, id, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'party.updated',
      entity: 'party',
      entityId: id,
      before: before as unknown as Record<string, unknown>,
      after: updated as unknown as Record<string, unknown>,
    });

    return updated;
  }

  async deleteParty(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const party = await this.getPartyById(companyId, id);
    await this.repository.softDeleteParty(companyId, id, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'party.deleted',
      entity: 'party',
      entityId: id,
      before: party as unknown as Record<string, unknown>,
    });

    return { success: true, message: `Party ${party.name} (${party.code}) removed successfully` };
  }

  // --- Address Methods ---
  async addAddress(
    companyId: string,
    partyId: string,
    dto: CreatePartyAddressDto,
    actor?: { id?: string; email?: string },
  ) {
    await this.getPartyById(companyId, partyId);
    return this.repository.addAddress(companyId, partyId, dto, actor?.id);
  }

  async deleteAddress(
    companyId: string,
    partyId: string,
    addressId: string,
    actor?: { id?: string; email?: string },
  ) {
    await this.getPartyById(companyId, partyId);
    await this.repository.deleteAddress(companyId, addressId, actor?.id);
    return { success: true, message: 'Address removed successfully' };
  }

  // --- Bank Account Methods ---
  async addBankAccount(
    companyId: string,
    partyId: string,
    dto: CreatePartyBankAccountDto,
    actor?: { id?: string; email?: string },
  ) {
    await this.getPartyById(companyId, partyId);
    return this.repository.addBankAccount(companyId, partyId, dto, actor?.id);
  }

  async deleteBankAccount(
    companyId: string,
    partyId: string,
    bankAccountId: string,
    actor?: { id?: string; email?: string },
  ) {
    await this.getPartyById(companyId, partyId);
    await this.repository.deleteBankAccount(companyId, bankAccountId, actor?.id);
    return { success: true, message: 'Bank account removed successfully' };
  }

  // --- Tax Rate Methods ---
  async createTaxRate(
    companyId: string,
    dto: CreateTaxRateDto,
    actor?: { id?: string; email?: string },
  ) {
    return this.repository.createTaxRate(companyId, dto, actor?.id);
  }

  async listTaxRates(companyId: string) {
    return this.repository.listTaxRates(companyId);
  }

  async updateTaxRate(
    companyId: string,
    id: string,
    dto: UpdateTaxRateDto,
    actor?: { id?: string; email?: string },
  ) {
    const tax = await this.repository.findTaxRateById(companyId, id);
    if (!tax) {
      throw new NotFoundException(`Tax rate with ID "${id}" not found`);
    }
    return this.repository.updateTaxRate(companyId, id, dto, actor?.id);
  }
}
