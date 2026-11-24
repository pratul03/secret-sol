import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import {
  AssignSalaryStructureDto,
  CreatePayrollRunDto,
  CreateSalaryStructureDto,
  QueryPayrollRunDto,
  QueryPayslipDto,
} from './dto';

@Injectable()
export class PayrollRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  // --- Salary Structures ---
  async createSalaryStructure(companyId: string, dto: CreateSalaryStructureDto) {
    return this.prisma.salaryStructure.create({
      data: {
        companyId,
        name: dto.name,
        description: dto.description,
        ctc: new Prisma.Decimal(dto.ctc),
        basic: new Prisma.Decimal(dto.basic),
        hra: new Prisma.Decimal(dto.hra),
        specialAllowance: new Prisma.Decimal(dto.specialAllowance ?? 0),
        employerPf: new Prisma.Decimal(dto.employerPf ?? 0),
        employerEsi: new Prisma.Decimal(dto.employerEsi ?? 0),
      },
    });
  }

  async listSalaryStructures(companyId: string) {
    return this.prisma.salaryStructure.findMany({
      where: { companyId, deletedAt: null },
      orderBy: { name: 'asc' },
    });
  }

  async findSalaryStructureById(companyId: string, id: string) {
    return this.prisma.salaryStructure.findFirst({
      where: { id, companyId, deletedAt: null },
    });
  }

  async assignSalaryStructure(companyId: string, dto: AssignSalaryStructureDto) {
    const structure = await this.findSalaryStructureById(companyId, dto.salaryStructureId);
    if (!structure) throw new Error('Salary structure not found');

    return this.prisma.employeeSalaryAssignment.create({
      data: {
        companyId,
        employeeId: dto.employeeId,
        salaryStructureId: dto.salaryStructureId,
        effectiveFrom: new Date(dto.effectiveFrom),
        effectiveTo: dto.effectiveTo ? new Date(dto.effectiveTo) : null,
        ctc: structure.ctc,
        basic: structure.basic,
        hra: structure.hra,
        specialAllowance: structure.specialAllowance,
      },
      include: { employee: true, salaryStructure: true },
    });
  }

  async findEmployeeActiveSalary(companyId: string, employeeId: string) {
    return this.prisma.employeeSalaryAssignment.findFirst({
      where: {
        companyId,
        employeeId,
      },
      orderBy: { effectiveFrom: 'desc' },
      include: { salaryStructure: true },
    });
  }

  // --- Payroll Runs ---
  async createPayrollRun(companyId: string, dto: CreatePayrollRunDto, createdBy?: string) {
    return this.prisma.payrollRun.create({
      data: {
        companyId,
        month: dto.month,
        year: dto.year,
        status: 'DRAFT',
        notes: dto.notes,
        createdBy,
      },
    });
  }

  async findPayrollRunById(companyId: string, id: string) {
    return this.prisma.payrollRun.findFirst({
      where: { id, companyId },
      include: { payslips: { include: { employee: true } } },
    });
  }

  async findPayrollRunByPeriod(companyId: string, month: number, year: number) {
    return this.prisma.payrollRun.findUnique({
      where: { companyId_month_year: { companyId, month, year } },
    });
  }

  async listPayrollRuns(companyId: string, query: QueryPayrollRunDto) {
    const where: Prisma.PayrollRunWhereInput = { companyId };
    if (query.year) where.year = query.year;
    if (query.status) where.status = query.status;

    const [total, data] = await Promise.all([
      this.prisma.payrollRun.count({ where }),
      this.prisma.payrollRun.findMany({
        where,
        skip: query.skip,
        take: query.take,
        orderBy: [{ year: 'desc' }, { month: 'desc' }],
      }),
    ]);

    return { total, data };
  }

  async generatePayslipsForRun(companyId: string, runId: string, month: number, year: number) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Fetch active employees with current salary assignments
      const employees = await tx.employee.findMany({
        where: { companyId, status: 'ACTIVE', deletedAt: null },
        include: {
          salaryAssignments: {
            orderBy: { effectiveFrom: 'desc' },
            take: 1,
          },
        },
      });

      let totalRunGross = new Prisma.Decimal(0);
      let totalRunDeductions = new Prisma.Decimal(0);
      let totalRunNet = new Prisma.Decimal(0);

      // 2. Compute each payslip
      for (const emp of employees) {
        const assignment = emp.salaryAssignments[0];
        if (!assignment) continue;

        const basic = assignment.basic;
        const hra = assignment.hra;
        const special = assignment.specialAllowance;
        const gross = basic.plus(hra).plus(special);

        // Indian statutory deductions:
        // PF: 12% of basic, capped at standard 1800 if desired or strict 12%
        const pf = basic.times(0.12);
        // ESI: 0.75% of gross if gross <= 21000, else 0
        const esi = gross.lte(21000) ? gross.times(0.0075) : new Prisma.Decimal(0);
        // Professional Tax: standard 200/month
        const pt = new Prisma.Decimal(200);
        const tds = new Prisma.Decimal(0);

        const deductions = pf.plus(esi).plus(pt).plus(tds);
        const net = gross.minus(deductions);

        totalRunGross = totalRunGross.plus(gross);
        totalRunDeductions = totalRunDeductions.plus(deductions);
        totalRunNet = totalRunNet.plus(net);

        await tx.payslip.upsert({
          where: {
            payrollRunId_employeeId: {
              payrollRunId: runId,
              employeeId: emp.id,
            },
          },
          create: {
            companyId,
            payrollRunId: runId,
            employeeId: emp.id,
            month,
            year,
            workingDays: new Prisma.Decimal(30),
            presentDays: new Prisma.Decimal(30),
            paidLeaveDays: new Prisma.Decimal(0),
            unpaidLeaveDays: new Prisma.Decimal(0),
            basic,
            hra,
            specialAllowance: special,
            grossEarnings: gross,
            employeePf: pf,
            employeeEsi: esi,
            professionalTax: pt,
            tds,
            totalDeductions: deductions,
            netPay: net,
            status: 'GENERATED',
          },
          update: {
            basic,
            hra,
            specialAllowance: special,
            grossEarnings: gross,
            employeePf: pf,
            employeeEsi: esi,
            professionalTax: pt,
            totalDeductions: deductions,
            netPay: net,
          },
        });
      }

      // 3. Update PayrollRun status and grand totals
      return tx.payrollRun.update({
        where: { id: runId },
        data: {
          totalGross: totalRunGross,
          totalDeductions: totalRunDeductions,
          totalNet: totalRunNet,
          status: 'PROCESSING',
        },
        include: { payslips: true },
      });
    });
  }

  async updatePayrollRunStatus(companyId: string, id: string, status: string, paymentDate?: Date) {
    return this.prisma.payrollRun.update({
      where: { id, companyId },
      data: {
        status,
        ...(paymentDate && { paymentDate }),
      },
    });
  }

  // --- Payslips ---
  async listPayslips(companyId: string, query: QueryPayslipDto) {
    const where: Prisma.PayslipWhereInput = { companyId };
    if (query.payrollRunId) where.payrollRunId = query.payrollRunId;
    if (query.employeeId) where.employeeId = query.employeeId;
    if (query.month) where.month = query.month;
    if (query.year) where.year = query.year;

    const [total, data] = await Promise.all([
      this.prisma.payslip.count({ where }),
      this.prisma.payslip.findMany({
        where,
        skip: query.skip,
        take: query.take,
        include: {
          employee: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              employeeCode: true,
              pan: true,
              uan: true,
              bankAccountNumber: true,
              bankIfsc: true,
              bankName: true,
            },
          },
        },
      }),
    ]);

    return { total, data };
  }

  async findPayslipById(companyId: string, id: string) {
    return this.prisma.payslip.findFirst({
      where: { id, companyId },
      include: {
        employee: true,
        payrollRun: true,
      },
    });
  }

  // --- Global Formula Config ---
  async getGlobalConfig(companyId: string) {
    return this.prisma.payrollGlobalConfig.findUnique({
      where: { companyId },
    });
  }

  async upsertGlobalConfig(companyId: string, data: any) {
    return this.prisma.payrollGlobalConfig.upsert({
      where: { companyId },
      create: {
        companyId,
        basicPct:
          data.basicPct !== undefined ? new Prisma.Decimal(data.basicPct) : new Prisma.Decimal(50),
        hraPct:
          data.hraPct !== undefined ? new Prisma.Decimal(data.hraPct) : new Prisma.Decimal(50),
        pfPct: data.pfPct !== undefined ? new Prisma.Decimal(data.pfPct) : new Prisma.Decimal(12),
        pfCap: data.pfCap !== undefined ? new Prisma.Decimal(data.pfCap) : new Prisma.Decimal(1800),
        esiPct:
          data.esiPct !== undefined ? new Prisma.Decimal(data.esiPct) : new Prisma.Decimal(0.75),
        esiThreshold:
          data.esiThreshold !== undefined
            ? new Prisma.Decimal(data.esiThreshold)
            : new Prisma.Decimal(21000),
        professionalTax:
          data.professionalTax !== undefined
            ? new Prisma.Decimal(data.professionalTax)
            : new Prisma.Decimal(200),
        customAllowances: data.customAllowances || [],
        customDeductions: data.customDeductions || [],
      },
      update: {
        ...(data.basicPct !== undefined ? { basicPct: new Prisma.Decimal(data.basicPct) } : {}),
        ...(data.hraPct !== undefined ? { hraPct: new Prisma.Decimal(data.hraPct) } : {}),
        ...(data.pfPct !== undefined ? { pfPct: new Prisma.Decimal(data.pfPct) } : {}),
        ...(data.pfCap !== undefined ? { pfCap: new Prisma.Decimal(data.pfCap) } : {}),
        ...(data.esiPct !== undefined ? { esiPct: new Prisma.Decimal(data.esiPct) } : {}),
        ...(data.esiThreshold !== undefined
          ? { esiThreshold: new Prisma.Decimal(data.esiThreshold) }
          : {}),
        ...(data.professionalTax !== undefined
          ? { professionalTax: new Prisma.Decimal(data.professionalTax) }
          : {}),
        ...(data.customAllowances !== undefined ? { customAllowances: data.customAllowances } : {}),
        ...(data.customDeductions !== undefined ? { customDeductions: data.customDeductions } : {}),
      },
    });
  }
}
