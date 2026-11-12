import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import {
  CreateLeaveRequestDto,
  CreateLeaveTypeDto,
  QueryLeaveBalanceDto,
  QueryLeaveRequestDto,
  UpdateLeaveTypeDto,
} from './dto';

@Injectable()
export class LeaveRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  // --- Leave Types ---
  async createLeaveType(companyId: string, dto: CreateLeaveTypeDto) {
    return this.prisma.leaveType.create({
      data: {
        companyId,
        name: dto.name,
        code: dto.code.toUpperCase(),
        daysPerYear: new Prisma.Decimal(dto.daysPerYear),
        isCarryForward: dto.isCarryForward ?? false,
        maxCarryForwardDays: new Prisma.Decimal(dto.maxCarryForwardDays ?? 0),
        requiresApproval: dto.requiresApproval ?? true,
      },
    });
  }

  async listLeaveTypes(companyId: string) {
    return this.prisma.leaveType.findMany({
      where: { companyId, deletedAt: null },
      orderBy: { name: 'asc' },
    });
  }

  async findLeaveTypeById(companyId: string, id: string) {
    return this.prisma.leaveType.findFirst({
      where: { id, companyId, deletedAt: null },
    });
  }

  async updateLeaveType(companyId: string, id: string, dto: UpdateLeaveTypeDto) {
    return this.prisma.leaveType.update({
      where: { id, companyId },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.code && { code: dto.code.toUpperCase() }),
        ...(dto.daysPerYear !== undefined && { daysPerYear: new Prisma.Decimal(dto.daysPerYear) }),
        ...(dto.isCarryForward !== undefined && { isCarryForward: dto.isCarryForward }),
        ...(dto.maxCarryForwardDays !== undefined && {
          maxCarryForwardDays: new Prisma.Decimal(dto.maxCarryForwardDays),
        }),
        ...(dto.requiresApproval !== undefined && { requiresApproval: dto.requiresApproval }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
    });
  }

  // --- Leave Balances ---
  async getOrCreateBalance(
    companyId: string,
    employeeId: string,
    leaveTypeId: string,
    year: number,
  ) {
    const existing = await this.prisma.leaveBalance.findUnique({
      where: {
        employeeId_leaveTypeId_year: { employeeId, leaveTypeId, year },
      },
      include: { leaveType: true },
    });

    if (existing) return existing;

    const leaveType = await this.findLeaveTypeById(companyId, leaveTypeId);
    const allocated = leaveType ? leaveType.daysPerYear : new Prisma.Decimal(0);

    return this.prisma.leaveBalance.create({
      data: {
        companyId,
        employeeId,
        leaveTypeId,
        year,
        allocatedDays: allocated,
        usedDays: new Prisma.Decimal(0),
        pendingDays: new Prisma.Decimal(0),
        balanceDays: allocated,
      },
      include: { leaveType: true },
    });
  }

  async listLeaveBalances(companyId: string, query: QueryLeaveBalanceDto) {
    const where: Prisma.LeaveBalanceWhereInput = { companyId };
    if (query.employeeId) where.employeeId = query.employeeId;
    if (query.year) where.year = query.year;

    return this.prisma.leaveBalance.findMany({
      where,
      include: {
        leaveType: true,
        employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
      },
      orderBy: { year: 'desc' },
    });
  }

  // --- Leave Requests ---
  async createLeaveRequest(companyId: string, dto: CreateLeaveRequestDto) {
    const daysDecimal = new Prisma.Decimal(dto.totalDays);
    const year = new Date(dto.startDate).getFullYear();

    return this.prisma.$transaction(async (tx) => {
      // Update pending days in balance
      await tx.leaveBalance.upsert({
        where: {
          employeeId_leaveTypeId_year: {
            employeeId: dto.employeeId,
            leaveTypeId: dto.leaveTypeId,
            year,
          },
        },
        create: {
          companyId,
          employeeId: dto.employeeId,
          leaveTypeId: dto.leaveTypeId,
          year,
          allocatedDays: new Prisma.Decimal(0),
          usedDays: new Prisma.Decimal(0),
          pendingDays: daysDecimal,
          balanceDays: new Prisma.Decimal(0),
        },
        update: {
          pendingDays: { increment: daysDecimal },
        },
      });

      return tx.leaveRequest.create({
        data: {
          companyId,
          employeeId: dto.employeeId,
          leaveTypeId: dto.leaveTypeId,
          startDate: new Date(dto.startDate),
          endDate: new Date(dto.endDate),
          totalDays: daysDecimal,
          reason: dto.reason,
          status: 'PENDING',
        },
        include: {
          leaveType: true,
          employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
        },
      });
    });
  }

  async findLeaveRequestById(companyId: string, id: string) {
    return this.prisma.leaveRequest.findFirst({
      where: { id, companyId },
      include: {
        leaveType: true,
        employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
      },
    });
  }

  async listLeaveRequests(companyId: string, query: QueryLeaveRequestDto) {
    const where: Prisma.LeaveRequestWhereInput = { companyId };
    if (query.employeeId) where.employeeId = query.employeeId;
    if (query.leaveTypeId) where.leaveTypeId = query.leaveTypeId;
    if (query.status) where.status = query.status;

    const [total, data] = await Promise.all([
      this.prisma.leaveRequest.count({ where }),
      this.prisma.leaveRequest.findMany({
        where,
        skip: query.skip,
        take: query.take,
        orderBy: { createdAt: 'desc' },
        include: {
          leaveType: true,
          employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
        },
      }),
    ]);

    return { total, data };
  }

  async approveLeaveRequest(companyId: string, id: string, approvedBy?: string) {
    return this.prisma.$transaction(async (tx) => {
      const request = await tx.leaveRequest.findUnique({
        where: { id },
      });

      if (!request) throw new Error('Leave request not found');

      const updated = await tx.leaveRequest.update({
        where: { id, companyId },
        data: {
          status: 'APPROVED',
          approvedBy,
          approvedAt: new Date(),
        },
        include: { leaveType: true, employee: true },
      });

      const year = new Date(request.startDate).getFullYear();

      // Deduct from pending, add to used, recalculate balance
      const balance = await tx.leaveBalance.findUnique({
        where: {
          employeeId_leaveTypeId_year: {
            employeeId: request.employeeId,
            leaveTypeId: request.leaveTypeId,
            year,
          },
        },
      });

      if (balance) {
        const newPending = Prisma.Decimal.max(0, balance.pendingDays.minus(request.totalDays));
        const newUsed = balance.usedDays.plus(request.totalDays);
        const newBalance = balance.allocatedDays.minus(newUsed);

        await tx.leaveBalance.update({
          where: { id: balance.id },
          data: {
            pendingDays: newPending,
            usedDays: newUsed,
            balanceDays: newBalance,
          },
        });
      }

      return updated;
    });
  }

  async rejectLeaveRequest(
    companyId: string,
    id: string,
    rejectionReason?: string,
    rejectedBy?: string,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const request = await tx.leaveRequest.findUnique({
        where: { id },
      });

      if (!request) throw new Error('Leave request not found');

      const updated = await tx.leaveRequest.update({
        where: { id, companyId },
        data: {
          status: 'REJECTED',
          approvedBy: rejectedBy,
          rejectionReason,
        },
        include: { leaveType: true, employee: true },
      });

      const year = new Date(request.startDate).getFullYear();

      // Decrement pendingDays in balance
      const balance = await tx.leaveBalance.findUnique({
        where: {
          employeeId_leaveTypeId_year: {
            employeeId: request.employeeId,
            leaveTypeId: request.leaveTypeId,
            year,
          },
        },
      });

      if (balance) {
        const newPending = Prisma.Decimal.max(0, balance.pendingDays.minus(request.totalDays));
        await tx.leaveBalance.update({
          where: { id: balance.id },
          data: { pendingDays: newPending },
        });
      }

      return updated;
    });
  }
}
