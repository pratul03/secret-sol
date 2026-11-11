import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AuditService } from '@/core/audit/audit.service';
import { buildPaginatedResponse } from '@/core/common/utils';
import { EventBusService, GenericDomainEvent } from '@/core/events';
import { AttendanceRepository } from './attendance.repository';
import {
  CheckInDto,
  CheckOutDto,
  CreateRegularizationDto,
  QueryAttendanceDto,
  QueryRegularizationDto,
  RejectRegularizationDto,
} from './dto';

@Injectable()
export class AttendanceService {
  constructor(
    private readonly repository: AttendanceRepository,
    private readonly auditService: AuditService,
    private readonly eventBus: EventBusService,
  ) {}

  async checkIn(companyId: string, dto: CheckInDto, _actor?: { id?: string; email?: string }) {
    const record = await this.repository.checkIn(companyId, dto);

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'attendance.checked_in',
        companyId,
        aggregateId: record.id,
        aggregateType: 'attendance_record',
        payload: {
          employeeId: dto.employeeId,
          checkIn: record.checkIn,
          source: record.source,
        },
      }),
    );

    return record;
  }

  async checkOut(companyId: string, dto: CheckOutDto, _actor?: { id?: string; email?: string }) {
    const record = await this.repository.checkOut(companyId, dto);

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'attendance.checked_out',
        companyId,
        aggregateId: record.id,
        aggregateType: 'attendance_record',
        payload: {
          employeeId: dto.employeeId,
          checkOut: record.checkOut,
          totalHours: Number(record.totalHours),
        },
      }),
    );

    return record;
  }

  async listAttendanceRecords(companyId: string, query: QueryAttendanceDto) {
    const { total, data } = await this.repository.listAttendanceRecords(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  async createRegularization(
    companyId: string,
    dto: CreateRegularizationDto,
    actor?: { id?: string; email?: string },
  ) {
    const reg = await this.repository.createRegularization(companyId, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'attendance.regularization.requested',
      entity: 'attendance_regularization',
      entityId: reg.id,
      after: { employeeId: dto.employeeId, date: dto.attendanceDate, reason: dto.reason },
    });

    return reg;
  }

  async listRegularizations(companyId: string, query: QueryRegularizationDto) {
    const { total, data } = await this.repository.listRegularizations(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  async approveRegularization(
    companyId: string,
    id: string,
    actor?: { id?: string; email?: string },
  ) {
    const reg = await this.repository.findRegularizationById(companyId, id);
    if (!reg) throw new NotFoundException(`Regularization ${id} not found`);
    if (reg.status !== 'PENDING') {
      throw new BadRequestException(`Cannot approve regularization in status "${reg.status}"`);
    }

    const updated = await this.repository.updateRegularizationStatus(
      companyId,
      id,
      'APPROVED',
      actor?.id,
    );

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'attendance.regularization.approved',
      entity: 'attendance_regularization',
      entityId: id,
      before: { status: reg.status },
      after: { status: 'APPROVED' },
    });

    return updated;
  }

  async rejectRegularization(
    companyId: string,
    id: string,
    dto: RejectRegularizationDto,
    actor?: { id?: string; email?: string },
  ) {
    const reg = await this.repository.findRegularizationById(companyId, id);
    if (!reg) throw new NotFoundException(`Regularization ${id} not found`);
    if (reg.status !== 'PENDING') {
      throw new BadRequestException(`Cannot reject regularization in status "${reg.status}"`);
    }

    const updated = await this.repository.updateRegularizationStatus(
      companyId,
      id,
      'REJECTED',
      actor?.id,
      dto.rejectionReason,
    );

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'attendance.regularization.rejected',
      entity: 'attendance_regularization',
      entityId: id,
      before: { status: reg.status },
      after: { status: 'REJECTED', reason: dto.rejectionReason },
    });

    return updated;
  }
}
