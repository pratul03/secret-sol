import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import { CreateExitDto, QueryExitDto, UpdateClearanceDto } from './dto';

@Injectable()
export class OffboardingRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  async createExit(companyId: string, dto: CreateExitDto) {
    return this.prisma.offboardingExit.create({
      data: {
        companyId,
        employeeId: dto.employeeId,
        lastWorkingDay: new Date(dto.lastWorkingDay),
        reason: dto.reason,
        notes: dto.notes,
        status: 'IN_CLEARANCE',
      },
    });
  }

  async listExits(companyId: string, query: QueryExitDto) {
    const where: Prisma.OffboardingExitWhereInput = {
      companyId,
      ...(query.status ? { status: query.status } : {}),
    };

    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.offboardingExit.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.offboardingExit.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  async findExitById(companyId: string, id: string) {
    return this.prisma.offboardingExit.findFirst({
      where: { id, companyId },
    });
  }

  async updateClearance(companyId: string, id: string, dto: UpdateClearanceDto) {
    const exit = await this.prisma.offboardingExit.findFirst({
      where: { id, companyId },
    });
    if (!exit) return null;

    const it = dto.itClearance !== undefined ? dto.itClearance : exit.itClearance;
    const fin = dto.financeClearance !== undefined ? dto.financeClearance : exit.financeClearance;
    const mgr = dto.managerClearance !== undefined ? dto.managerClearance : exit.managerClearance;
    const hr = dto.hrClearance !== undefined ? dto.hrClearance : exit.hrClearance;

    const allCleared = it && fin && mgr && hr;

    return this.prisma.offboardingExit.updateMany({
      where: { id, companyId },
      data: {
        ...(dto.itClearance !== undefined ? { itClearance: dto.itClearance } : {}),
        ...(dto.financeClearance !== undefined ? { financeClearance: dto.financeClearance } : {}),
        ...(dto.managerClearance !== undefined ? { managerClearance: dto.managerClearance } : {}),
        ...(dto.hrClearance !== undefined ? { hrClearance: dto.hrClearance } : {}),
        ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
        status: allCleared ? 'CLEARED' : 'IN_CLEARANCE',
      },
    });
  }

  async createAlumniProfile(
    companyId: string,
    data: {
      employeeId: string;
      employeeCode: string;
      fullName: string;
      personalEmail?: string;
      department: string;
      designation: string;
      joiningDate: Date;
      relievedDate: Date;
      tenureMonths: number;
    },
  ) {
    return this.prisma.alumniProfile.create({
      data: {
        companyId,
        ...data,
      },
    });
  }

  async listAlumni(companyId: string) {
    return this.prisma.alumniProfile.findMany({
      where: { companyId },
      orderBy: { relievedDate: 'desc' },
    });
  }
}
