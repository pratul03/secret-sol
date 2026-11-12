import { ConflictException, Injectable } from '@nestjs/common';
import { AuditService } from '@/core/audit/audit.service';
import { CreateHolidayDto, CreateWorkShiftDto, QueryHolidayDto } from './dto';
import { ShiftsRepository } from './shifts.repository';

@Injectable()
export class ShiftsService {
  constructor(
    private readonly repository: ShiftsRepository,
    private readonly auditService: AuditService,
  ) {}

  // --- Holidays ---
  async createHoliday(
    companyId: string,
    dto: CreateHolidayDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findHolidayByDate(companyId, new Date(dto.date));
    if (existing) {
      throw new ConflictException(`Holiday on date "${dto.date}" already exists`);
    }

    const holiday = await this.repository.createHoliday(companyId, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'hrms.holiday.created',
      entity: 'holiday',
      entityId: holiday.id,
      after: { name: holiday.name, date: holiday.date },
    });

    return holiday;
  }

  async listHolidays(companyId: string, query: QueryHolidayDto) {
    return this.repository.listHolidays(companyId, query);
  }

  // --- Shifts ---
  async createWorkShift(
    companyId: string,
    dto: CreateWorkShiftDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findWorkShiftByName(companyId, dto.name);
    if (existing) {
      throw new ConflictException(`Shift with name "${dto.name}" already exists`);
    }

    const shift = await this.repository.createWorkShift(companyId, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'hrms.shift.created',
      entity: 'work_shift',
      entityId: shift.id,
      after: {
        name: shift.name,
        startTime: shift.startTime,
        endTime: shift.endTime,
      },
    });

    return shift;
  }

  async listWorkShifts(companyId: string) {
    return this.repository.listWorkShifts(companyId);
  }
}
