import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import {
  CheckInDto,
  CheckOutDto,
  CreateRegularizationDto,
  QueryAttendanceDto,
  QueryRegularizationDto,
} from './dto';

@Injectable()
export class AttendanceRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  private getDateOnly(d: Date): Date {
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  }

  // --- Check-in & Check-out ---
  async checkIn(companyId: string, dto: CheckInDto) {
    const timestamp = dto.timestamp ? new Date(dto.timestamp) : new Date();
    const dateOnly = this.getDateOnly(timestamp);

    return this.prisma.attendanceRecord.upsert({
      where: {
        companyId_employeeId_date: {
          companyId,
          employeeId: dto.employeeId,
          date: dateOnly,
        },
      },
      create: {
        companyId,
        employeeId: dto.employeeId,
        date: dateOnly,
        checkIn: timestamp,
        status: 'PRESENT',
        source: dto.source ?? 'WEB',
        checkInLatitude: dto.latitude !== undefined ? new Prisma.Decimal(dto.latitude) : null,
        checkInLongitude: dto.longitude !== undefined ? new Prisma.Decimal(dto.longitude) : null,
        notes: dto.notes,
      },
      update: {
        checkIn: timestamp,
        source: dto.source ?? 'WEB',
        notes: dto.notes,
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
      },
    });
  }

  async checkOut(companyId: string, dto: CheckOutDto) {
    const timestamp = dto.timestamp ? new Date(dto.timestamp) : new Date();
    const dateOnly = this.getDateOnly(timestamp);

    const record = await this.prisma.attendanceRecord.findUnique({
      where: {
        companyId_employeeId_date: {
          companyId,
          employeeId: dto.employeeId,
          date: dateOnly,
        },
      },
    });

    const checkInTime = record?.checkIn ?? timestamp;
    const diffMs = timestamp.getTime() - checkInTime.getTime();
    const hours = Math.max(0, diffMs / (1000 * 60 * 60));
    const hoursDecimal = new Prisma.Decimal(hours.toFixed(2));
    const status = hours >= 8 ? 'PRESENT' : hours >= 4 ? 'HALF_DAY' : 'PRESENT';

    return this.prisma.attendanceRecord.upsert({
      where: {
        companyId_employeeId_date: {
          companyId,
          employeeId: dto.employeeId,
          date: dateOnly,
        },
      },
      create: {
        companyId,
        employeeId: dto.employeeId,
        date: dateOnly,
        checkIn: timestamp,
        checkOut: timestamp,
        totalHours: new Prisma.Decimal(0),
        status: 'PRESENT',
        notes: dto.notes,
      },
      update: {
        checkOut: timestamp,
        totalHours: hoursDecimal,
        status,
        notes: dto.notes,
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
      },
    });
  }

  async findTodayRecord(companyId: string, employeeId: string) {
    const today = this.getDateOnly(new Date());
    return this.prisma.attendanceRecord.findUnique({
      where: {
        companyId_employeeId_date: {
          companyId,
          employeeId,
          date: today,
        },
      },
    });
  }

  async listAttendanceRecords(companyId: string, query: QueryAttendanceDto) {
    const where: Prisma.AttendanceRecordWhereInput = { companyId };

    if (query.employeeId) where.employeeId = query.employeeId;
    if (query.status) where.status = query.status;
    if (query.fromDate || query.toDate) {
      where.date = {
        ...(query.fromDate && { gte: new Date(query.fromDate) }),
        ...(query.toDate && { lte: new Date(query.toDate) }),
      };
    }

    const [total, data] = await Promise.all([
      this.prisma.attendanceRecord.count({ where }),
      this.prisma.attendanceRecord.findMany({
        where,
        skip: query.skip,
        take: query.take,
        orderBy: { date: 'desc' },
        include: {
          employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
        },
      }),
    ]);

    return { total, data };
  }

  // --- Regularization ---
  async createRegularization(companyId: string, dto: CreateRegularizationDto) {
    return this.prisma.attendanceRegularization.create({
      data: {
        companyId,
        employeeId: dto.employeeId,
        attendanceDate: new Date(dto.attendanceDate),
        requestedCheckIn: dto.requestedCheckIn ? new Date(dto.requestedCheckIn) : null,
        requestedCheckOut: dto.requestedCheckOut ? new Date(dto.requestedCheckOut) : null,
        reason: dto.reason,
        status: 'PENDING',
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
      },
    });
  }

  async findRegularizationById(companyId: string, id: string) {
    return this.prisma.attendanceRegularization.findFirst({
      where: { id, companyId },
      include: { employee: true },
    });
  }

  async listRegularizations(companyId: string, query: QueryRegularizationDto) {
    const where: Prisma.AttendanceRegularizationWhereInput = { companyId };
    if (query.employeeId) where.employeeId = query.employeeId;
    if (query.status) where.status = query.status;

    const [total, data] = await Promise.all([
      this.prisma.attendanceRegularization.count({ where }),
      this.prisma.attendanceRegularization.findMany({
        where,
        skip: query.skip,
        take: query.take,
        orderBy: { createdAt: 'desc' },
        include: {
          employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
        },
      }),
    ]);

    return { total, data };
  }

  async updateRegularizationStatus(
    companyId: string,
    id: string,
    status: 'APPROVED' | 'REJECTED',
    approvedBy?: string,
    rejectionReason?: string,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const reg = await tx.attendanceRegularization.update({
        where: { id, companyId },
        data: {
          status,
          approvedBy,
          approvedAt: new Date(),
          rejectionReason,
        },
      });

      // If approved, update attendance record for that date
      if (status === 'APPROVED' && (reg.requestedCheckIn || reg.requestedCheckOut)) {
        const checkIn = reg.requestedCheckIn ?? new Date(reg.attendanceDate);
        const checkOut = reg.requestedCheckOut ?? checkIn;
        const diffMs = checkOut.getTime() - checkIn.getTime();
        const hours = Math.max(0, diffMs / (1000 * 60 * 60));
        const hoursDecimal = new Prisma.Decimal(hours.toFixed(2));
        const dayStatus = hours >= 8 ? 'PRESENT' : hours >= 4 ? 'HALF_DAY' : 'PRESENT';

        await tx.attendanceRecord.upsert({
          where: {
            companyId_employeeId_date: {
              companyId,
              employeeId: reg.employeeId,
              date: reg.attendanceDate,
            },
          },
          create: {
            companyId,
            employeeId: reg.employeeId,
            date: reg.attendanceDate,
            checkIn: reg.requestedCheckIn,
            checkOut: reg.requestedCheckOut,
            totalHours: hoursDecimal,
            status: dayStatus,
            notes: `Regularized: ${reg.reason}`,
          },
          update: {
            checkIn: reg.requestedCheckIn ?? undefined,
            checkOut: reg.requestedCheckOut ?? undefined,
            totalHours: hoursDecimal,
            status: dayStatus,
            notes: `Regularized: ${reg.reason}`,
          },
        });
      }

      return reg;
    });
  }
}
