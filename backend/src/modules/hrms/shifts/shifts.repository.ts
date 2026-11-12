import { Injectable } from '@nestjs/common';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import { CreateHolidayDto, CreateWorkShiftDto, QueryHolidayDto } from './dto';

@Injectable()
export class ShiftsRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  // --- Holidays ---
  async createHoliday(companyId: string, dto: CreateHolidayDto) {
    return this.prisma.holiday.create({
      data: {
        companyId,
        name: dto.name,
        date: new Date(dto.date),
        year: dto.year,
        isOptional: dto.isOptional ?? false,
      },
    });
  }

  async listHolidays(companyId: string, query: QueryHolidayDto) {
    return this.prisma.holiday.findMany({
      where: {
        companyId,
        ...(query.year ? { year: query.year } : {}),
      },
      orderBy: { date: 'asc' },
    });
  }

  async findHolidayByDate(companyId: string, date: Date) {
    return this.prisma.holiday.findFirst({
      where: { companyId, date },
    });
  }

  // --- Shifts ---
  async createWorkShift(companyId: string, dto: CreateWorkShiftDto) {
    return this.prisma.workShift.create({
      data: {
        companyId,
        name: dto.name,
        startTime: dto.startTime,
        endTime: dto.endTime,
        graceMinutes: dto.graceMinutes ?? 15,
        halfDayMinutes: dto.halfDayMinutes ?? 240,
        isDefault: dto.isDefault ?? false,
      },
    });
  }

  async listWorkShifts(companyId: string) {
    return this.prisma.workShift.findMany({
      where: { companyId, isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  async findWorkShiftByName(companyId: string, name: string) {
    return this.prisma.workShift.findFirst({
      where: { companyId, name },
    });
  }

  async findDefaultWorkShift(companyId: string) {
    return this.prisma.workShift.findFirst({
      where: { companyId, isDefault: true, isActive: true },
    });
  }
}
