import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuditService } from '@/core/audit/audit.service';
import { buildPaginatedResponse } from '@/core/common/utils';
import { EventBusService, GenericDomainEvent } from '@/core/events';
import { CreateContractDto, QueryContractDto, UpdateContractDto } from './dto';
import { ContractsRepository } from './contracts.repository';

@Injectable()
export class ContractsService {
  constructor(
    private readonly repository: ContractsRepository,
    private readonly auditService: AuditService,
    private readonly eventBus: EventBusService,
  ) {}

  async createContract(
    companyId: string,
    dto: CreateContractDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findContractByNumber(companyId, dto.contractNumber);
    if (existing) {
      throw new ConflictException(`Contract with number "${dto.contractNumber}" already exists`);
    }

    const contract = await this.repository.createContract(companyId, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'crm.contract.created',
      entity: 'contract',
      entityId: contract.id,
      after: {
        contractNumber: contract.contractNumber,
        title: contract.title,
        value: contract.value,
      },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'crm.contract.created',
        companyId,
        aggregateId: contract.id,
        aggregateType: 'contract',
        payload: {
          contractNumber: contract.contractNumber,
          title: contract.title,
          value: Number(contract.value),
        },
      }),
    );

    return contract;
  }

  async getContractById(companyId: string, id: string) {
    const contract = await this.repository.findContractById(companyId, id);
    if (!contract) throw new NotFoundException(`Contract ${id} not found`);
    return contract;
  }

  async listContracts(companyId: string, query: QueryContractDto) {
    const { total, data } = await this.repository.listContracts(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  async updateContract(
    companyId: string,
    id: string,
    dto: UpdateContractDto,
    actor?: { id?: string; email?: string },
  ) {
    const before = await this.getContractById(companyId, id);

    if (dto.contractNumber && dto.contractNumber !== before.contractNumber) {
      const duplicate = await this.repository.findContractByNumber(companyId, dto.contractNumber);
      if (duplicate && duplicate.id !== id) {
        throw new ConflictException(`Contract with number "${dto.contractNumber}" already exists`);
      }
    }

    const updated = await this.repository.updateContract(companyId, id, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'crm.contract.updated',
      entity: 'contract',
      entityId: id,
      before: { status: before.status, value: before.value },
      after: { status: updated.status, value: updated.value },
    });

    return updated;
  }

  async activateContract(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const contract = await this.getContractById(companyId, id);
    if (contract.status !== 'DRAFT') {
      throw new BadRequestException(`Cannot activate contract in status "${contract.status}"`);
    }

    const updated = await this.repository.updateContract(companyId, id, { status: 'ACTIVE' });

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'crm.contract.activated',
      entity: 'contract',
      entityId: id,
      before: { status: contract.status },
      after: { status: 'ACTIVE' },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'crm.contract.activated',
        companyId,
        aggregateId: id,
        aggregateType: 'contract',
        payload: {
          contractNumber: contract.contractNumber,
          title: contract.title,
          value: Number(contract.value),
        },
      }),
    );

    return updated;
  }

  async deleteContract(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const contract = await this.getContractById(companyId, id);
    await this.repository.softDeleteContract(companyId, id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'crm.contract.deleted',
      entity: 'contract',
      entityId: id,
      before: { contractNumber: contract.contractNumber },
    });

    return { success: true, message: `Contract ${contract.contractNumber} removed` };
  }
}
