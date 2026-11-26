import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AuditService } from '@/core/audit/audit.service';
import { PrismaService } from '@/core/prisma/prisma.service';
import { CreateExitDto, QueryExitDto, UpdateClearanceDto } from './dto';
import { OffboardingRepository } from './offboarding.repository';

@Injectable()
export class OffboardingService {
  constructor(
    private readonly repository: OffboardingRepository,
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async createExit(companyId: string, dto: CreateExitDto, actor?: { id?: string; email?: string }) {
    const employee = await this.prisma.employee.findFirst({
      where: { id: dto.employeeId, companyId },
    });
    if (!employee) throw new NotFoundException(`Employee ${dto.employeeId} not found`);

    const exit = await this.repository.createExit(companyId, dto);

    // Update employee status to NOTICE_PERIOD
    await this.prisma.employee.updateMany({
      where: { id: dto.employeeId, companyId },
      data: { status: 'NOTICE_PERIOD', relievingDate: new Date(dto.lastWorkingDay) },
    });

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'offboarding.exit.initiated',
      entity: 'offboarding_exit',
      entityId: exit.id,
      after: { employeeId: dto.employeeId, lastWorkingDay: dto.lastWorkingDay },
    });

    return exit;
  }

  async listExits(companyId: string, query: QueryExitDto) {
    return this.repository.listExits(companyId, query);
  }

  async updateClearance(
    companyId: string,
    id: string,
    dto: UpdateClearanceDto,
    actor?: { id?: string; email?: string },
  ) {
    const exit = await this.repository.findExitById(companyId, id);
    if (!exit) throw new NotFoundException(`Offboarding exit ${id} not found`);

    await this.repository.updateClearance(companyId, id, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'offboarding.clearance.updated',
      entity: 'offboarding_exit',
      entityId: id,
    });

    return this.repository.findExitById(companyId, id);
  }

  async finalizeExit(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const exit = await this.repository.findExitById(companyId, id);
    if (!exit) throw new NotFoundException(`Offboarding exit ${id} not found`);

    const employee = await this.prisma.employee.findFirst({
      where: { id: exit.employeeId, companyId },
      include: { department: true, designation: true },
    });
    if (!employee) throw new NotFoundException(`Employee record not found`);

    // Mark employee as TERMINATED / Relieved
    await this.prisma.employee.updateMany({
      where: { id: employee.id, companyId },
      data: { status: 'TERMINATED', relievingDate: exit.lastWorkingDay },
    });

    // Calculate tenure in months
    const join = new Date(employee.joiningDate);
    const relieve = new Date(exit.lastWorkingDay);
    const tenureMonths = Math.max(
      1,
      (relieve.getFullYear() - join.getFullYear()) * 12 + (relieve.getMonth() - join.getMonth()),
    );

    // Create Alumni profile
    const alumni = await this.repository.createAlumniProfile(companyId, {
      employeeId: employee.id,
      employeeCode: employee.employeeCode,
      fullName: `${employee.firstName} ${employee.lastName}`,
      personalEmail: employee.email,
      department: employee.department?.name || 'General',
      designation: employee.designation?.name || 'Staff',
      joiningDate: employee.joiningDate,
      relievedDate: exit.lastWorkingDay,
      tenureMonths,
    });

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'offboarding.exit.finalized',
      entity: 'alumni_profile',
      entityId: alumni.id,
      after: { employeeCode: employee.employeeCode, status: 'RELIEVED' },
    });

    return { exitId: id, alumni };
  }

  async listAlumni(companyId: string) {
    return this.repository.listAlumni(companyId);
  }
}
