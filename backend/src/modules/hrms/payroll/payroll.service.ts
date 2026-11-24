import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuditService } from '@/core/audit/audit.service';
import { buildPaginatedResponse } from '@/core/common/utils';
import { EventBusService, GenericDomainEvent } from '@/core/events';
import {
  AssignSalaryStructureDto,
  CreatePayrollRunDto,
  CreateSalaryStructureDto,
  QueryPayrollRunDto,
  QueryPayslipDto,
} from './dto';
import { PayrollRepository } from './payroll.repository';

@Injectable()
export class PayrollService {
  constructor(
    private readonly repository: PayrollRepository,
    private readonly auditService: AuditService,
    private readonly eventBus: EventBusService,
  ) {}

  // --- Salary Structures ---
  async createSalaryStructure(companyId: string, dto: CreateSalaryStructureDto) {
    return this.repository.createSalaryStructure(companyId, dto);
  }

  async listSalaryStructures(companyId: string) {
    return this.repository.listSalaryStructures(companyId);
  }

  async assignSalaryStructure(companyId: string, dto: AssignSalaryStructureDto) {
    return this.repository.assignSalaryStructure(companyId, dto);
  }

  // --- Payroll Runs ---
  async createPayrollRun(
    companyId: string,
    dto: CreatePayrollRunDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findPayrollRunByPeriod(companyId, dto.month, dto.year);
    if (existing) {
      throw new ConflictException(
        `Payroll Run for month ${dto.month}/${dto.year} already exists (Status: ${existing.status})`,
      );
    }

    const run = await this.repository.createPayrollRun(companyId, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'payroll.run.created',
      entity: 'payroll_run',
      entityId: run.id,
      after: { month: dto.month, year: dto.year },
    });

    return run;
  }

  async processPayrollRun(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const run = await this.repository.findPayrollRunById(companyId, id);
    if (!run) throw new NotFoundException(`Payroll run ${id} not found`);
    if (run.status === 'APPROVED' || run.status === 'PAID') {
      throw new BadRequestException(
        `Cannot re-process locked payroll run in status "${run.status}"`,
      );
    }

    const processed = await this.repository.generatePayslipsForRun(
      companyId,
      id,
      run.month,
      run.year,
    );

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'payroll.run.processed',
      entity: 'payroll_run',
      entityId: id,
      after: {
        totalGross: processed.totalGross,
        totalNet: processed.totalNet,
        payslipsCount: processed.payslips.length,
      },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'payroll.run.processed',
        companyId,
        aggregateId: id,
        aggregateType: 'payroll_run',
        payload: {
          month: run.month,
          year: run.year,
          totalNet: Number(processed.totalNet),
          count: processed.payslips.length,
        },
      }),
    );

    return processed;
  }

  async getPayrollRunById(companyId: string, id: string) {
    const run = await this.repository.findPayrollRunById(companyId, id);
    if (!run) throw new NotFoundException(`Payroll run ${id} not found`);
    return run;
  }

  async listPayrollRuns(companyId: string, query: QueryPayrollRunDto) {
    const { total, data } = await this.repository.listPayrollRuns(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  async approvePayrollRun(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const run = await this.getPayrollRunById(companyId, id);
    if (run.status !== 'PROCESSING') {
      throw new BadRequestException(
        `Only processed payroll runs can be approved (current: ${run.status})`,
      );
    }

    const updated = await this.repository.updatePayrollRunStatus(
      companyId,
      id,
      'APPROVED',
      new Date(),
    );

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'payroll.run.approved',
      entity: 'payroll_run',
      entityId: id,
      before: { status: run.status },
      after: { status: 'APPROVED' },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'payroll.run.approved',
        companyId,
        aggregateId: id,
        aggregateType: 'payroll_run',
        payload: { month: run.month, year: run.year, totalNet: Number(run.totalNet) },
      }),
    );

    return updated;
  }

  // --- Payslips ---
  async listPayslips(companyId: string, query: QueryPayslipDto) {
    const { total, data } = await this.repository.listPayslips(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  async getPayslipById(companyId: string, id: string) {
    const payslip = await this.repository.findPayslipById(companyId, id);
    if (!payslip) throw new NotFoundException(`Payslip ${id} not found`);
    return payslip;
  }

  // --- Global Formula Config ---
  async getGlobalConfig(companyId: string) {
    const config = await this.repository.getGlobalConfig(companyId);
    if (!config) {
      return {
        companyId,
        basicPct: 50,
        hraPct: 50,
        pfPct: 12,
        pfCap: 1800,
        esiPct: 0.75,
        esiThreshold: 21000,
        professionalTax: 200,
        customAllowances: [],
        customDeductions: [],
      };
    }
    return config;
  }

  async updateGlobalConfig(companyId: string, data: any, actor?: { id?: string; email?: string }) {
    const config = await this.repository.upsertGlobalConfig(companyId, data);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'payroll.global_config.updated',
      entity: 'payroll_global_config',
      entityId: config.id,
      after: { basicPct: config.basicPct, hraPct: config.hraPct },
    });

    return config;
  }
}
