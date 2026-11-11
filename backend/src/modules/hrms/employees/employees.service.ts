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
  CreateDepartmentDto,
  CreateDesignationDto,
  CreateEmployeeDto,
  QueryEmployeeDto,
  UpdateDepartmentDto,
  UpdateDesignationDto,
  UpdateEmployeeDto,
} from './dto';
import { EmployeesRepository } from './employees.repository';

@Injectable()
export class EmployeesService {
  constructor(
    private readonly repository: EmployeesRepository,
    private readonly auditService: AuditService,
    private readonly eventBus: EventBusService,
  ) {}

  // --- Departments ---
  async createDepartment(
    companyId: string,
    dto: CreateDepartmentDto,
    actor?: { id?: string; email?: string },
  ) {
    return this.repository.createDepartment(companyId, dto, actor?.id);
  }

  async listDepartments(companyId: string) {
    return this.repository.listDepartments(companyId);
  }

  async updateDepartment(
    companyId: string,
    id: string,
    dto: UpdateDepartmentDto,
    actor?: { id?: string; email?: string },
  ) {
    const dept = await this.repository.findDepartmentById(companyId, id);
    if (!dept) {
      throw new NotFoundException(`Department ${id} not found`);
    }
    return this.repository.updateDepartment(companyId, id, dto, actor?.id);
  }

  // --- Designations ---
  async createDesignation(
    companyId: string,
    dto: CreateDesignationDto,
    actor?: { id?: string; email?: string },
  ) {
    return this.repository.createDesignation(companyId, dto, actor?.id);
  }

  async listDesignations(companyId: string) {
    return this.repository.listDesignations(companyId);
  }

  async updateDesignation(
    companyId: string,
    id: string,
    dto: UpdateDesignationDto,
    actor?: { id?: string; email?: string },
  ) {
    const desig = await this.repository.findDesignationById(companyId, id);
    if (!desig) {
      throw new NotFoundException(`Designation ${id} not found`);
    }
    return this.repository.updateDesignation(companyId, id, dto, actor?.id);
  }

  // --- Employees ---
  async createEmployee(
    companyId: string,
    dto: CreateEmployeeDto,
    actor?: { id?: string; email?: string },
  ) {
    const existingCode = await this.repository.findEmployeeByCode(companyId, dto.employeeCode);
    if (existingCode) {
      throw new ConflictException(`Employee with code "${dto.employeeCode}" already exists`);
    }

    const existingEmail = await this.repository.findEmployeeByEmail(companyId, dto.email);
    if (existingEmail) {
      throw new ConflictException(`Employee with email "${dto.email}" already exists`);
    }

    if (dto.departmentId) {
      const dept = await this.repository.findDepartmentById(companyId, dto.departmentId);
      if (!dept) throw new BadRequestException(`Department ${dto.departmentId} not found`);
    }

    if (dto.designationId) {
      const desig = await this.repository.findDesignationById(companyId, dto.designationId);
      if (!desig) throw new BadRequestException(`Designation ${dto.designationId} not found`);
    }

    if (dto.managerId) {
      const manager = await this.repository.findEmployeeById(companyId, dto.managerId);
      if (!manager) throw new BadRequestException(`Manager ${dto.managerId} not found`);
    }

    const employee = await this.repository.createEmployee(companyId, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'employee.created',
      entity: 'employee',
      entityId: employee.id,
      after: {
        employeeCode: employee.employeeCode,
        name: `${employee.firstName} ${employee.lastName}`,
        email: employee.email,
      },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'employee.created',
        companyId,
        aggregateId: employee.id,
        aggregateType: 'employee',
        payload: {
          employeeCode: employee.employeeCode,
          name: `${employee.firstName} ${employee.lastName}`,
          email: employee.email,
        },
      }),
    );

    return employee;
  }

  async getEmployeeById(companyId: string, id: string) {
    const emp = await this.repository.findEmployeeById(companyId, id);
    if (!emp) {
      throw new NotFoundException(`Employee with ID "${id}" not found`);
    }
    return emp;
  }

  async listEmployees(companyId: string, query: QueryEmployeeDto) {
    const { total, data } = await this.repository.listEmployees(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  async updateEmployee(
    companyId: string,
    id: string,
    dto: UpdateEmployeeDto,
    actor?: { id?: string; email?: string },
  ) {
    const before = await this.getEmployeeById(companyId, id);

    if (dto.employeeCode && dto.employeeCode !== before.employeeCode) {
      const duplicate = await this.repository.findEmployeeByCode(companyId, dto.employeeCode);
      if (duplicate && duplicate.id !== id) {
        throw new ConflictException(`Employee with code "${dto.employeeCode}" already exists`);
      }
    }

    if (dto.email && dto.email.toLowerCase() !== before.email.toLowerCase()) {
      const duplicate = await this.repository.findEmployeeByEmail(companyId, dto.email);
      if (duplicate && duplicate.id !== id) {
        throw new ConflictException(`Employee with email "${dto.email}" already exists`);
      }
    }

    const updated = await this.repository.updateEmployee(companyId, id, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'employee.updated',
      entity: 'employee',
      entityId: id,
      before: { employeeCode: before.employeeCode, status: before.status },
      after: { employeeCode: updated.employeeCode, status: updated.status },
    });

    return updated;
  }

  async deleteEmployee(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const emp = await this.getEmployeeById(companyId, id);
    await this.repository.softDeleteEmployee(companyId, id, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'employee.deleted',
      entity: 'employee',
      entityId: id,
      before: { employeeCode: emp.employeeCode },
    });

    return { success: true, message: `Employee ${emp.firstName} ${emp.lastName} removed` };
  }
}
