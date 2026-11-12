import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AuditService } from '@/core/audit/audit.service';
import { buildPaginatedResponse } from '@/core/common/utils';
import { EventBusService, GenericDomainEvent } from '@/core/events';
import {
  CreateLeaveRequestDto,
  CreateLeaveTypeDto,
  QueryLeaveBalanceDto,
  QueryLeaveRequestDto,
  RejectLeaveRequestDto,
  UpdateLeaveTypeDto,
} from './dto';
import { LeaveRepository } from './leave.repository';

@Injectable()
export class LeaveService {
  constructor(
    private readonly repository: LeaveRepository,
    private readonly auditService: AuditService,
    private readonly eventBus: EventBusService,
  ) {}

  // --- Leave Types ---
  async createLeaveType(companyId: string, dto: CreateLeaveTypeDto) {
    return this.repository.createLeaveType(companyId, dto);
  }

  async listLeaveTypes(companyId: string) {
    return this.repository.listLeaveTypes(companyId);
  }

  async updateLeaveType(companyId: string, id: string, dto: UpdateLeaveTypeDto) {
    const leaveType = await this.repository.findLeaveTypeById(companyId, id);
    if (!leaveType) throw new NotFoundException(`Leave Type ${id} not found`);
    return this.repository.updateLeaveType(companyId, id, dto);
  }

  // --- Leave Balances ---
  async listLeaveBalances(companyId: string, query: QueryLeaveBalanceDto) {
    return this.repository.listLeaveBalances(companyId, query);
  }

  // --- Leave Requests ---
  async createLeaveRequest(
    companyId: string,
    dto: CreateLeaveRequestDto,
    actor?: { id?: string; email?: string },
  ) {
    const leaveType = await this.repository.findLeaveTypeById(companyId, dto.leaveTypeId);
    if (!leaveType) {
      throw new NotFoundException(`Leave Type ${dto.leaveTypeId} not found`);
    }

    const year = new Date(dto.startDate).getFullYear();
    const balance = await this.repository.getOrCreateBalance(
      companyId,
      dto.employeeId,
      dto.leaveTypeId,
      year,
    );

    const available = Number(balance.balanceDays) - Number(balance.pendingDays);
    if (available < dto.totalDays) {
      throw new BadRequestException(
        `Insufficient leave balance. Available: ${available} days, Requested: ${dto.totalDays} days`,
      );
    }

    const request = await this.repository.createLeaveRequest(companyId, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'leave.requested',
      entity: 'leave_request',
      entityId: request.id,
      after: {
        employeeId: dto.employeeId,
        leaveTypeId: dto.leaveTypeId,
        days: dto.totalDays,
      },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'leave.requested',
        companyId,
        aggregateId: request.id,
        aggregateType: 'leave_request',
        payload: {
          employeeId: dto.employeeId,
          leaveType: leaveType.name,
          days: dto.totalDays,
        },
      }),
    );

    return request;
  }

  async listLeaveRequests(companyId: string, query: QueryLeaveRequestDto) {
    const { total, data } = await this.repository.listLeaveRequests(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  async approveLeaveRequest(
    companyId: string,
    id: string,
    actor?: { id?: string; email?: string },
  ) {
    const request = await this.repository.findLeaveRequestById(companyId, id);
    if (!request) throw new NotFoundException(`Leave request ${id} not found`);
    if (request.status !== 'PENDING') {
      throw new BadRequestException(`Cannot approve request in status "${request.status}"`);
    }

    const updated = await this.repository.approveLeaveRequest(companyId, id, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'leave.approved',
      entity: 'leave_request',
      entityId: id,
      before: { status: request.status },
      after: { status: 'APPROVED' },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'leave.approved',
        companyId,
        aggregateId: id,
        aggregateType: 'leave_request',
        payload: { employeeId: request.employeeId, days: Number(request.totalDays) },
      }),
    );

    return updated;
  }

  async rejectLeaveRequest(
    companyId: string,
    id: string,
    dto: RejectLeaveRequestDto,
    actor?: { id?: string; email?: string },
  ) {
    const request = await this.repository.findLeaveRequestById(companyId, id);
    if (!request) throw new NotFoundException(`Leave request ${id} not found`);
    if (request.status !== 'PENDING') {
      throw new BadRequestException(`Cannot reject request in status "${request.status}"`);
    }

    const updated = await this.repository.rejectLeaveRequest(
      companyId,
      id,
      dto.rejectionReason,
      actor?.id,
    );

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'leave.rejected',
      entity: 'leave_request',
      entityId: id,
      before: { status: request.status },
      after: { status: 'REJECTED', reason: dto.rejectionReason },
    });

    return updated;
  }
}
