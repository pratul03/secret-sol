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
  CreateEmployeeDocumentDto,
  CreateEmployeeDto,
  CreateTeamDto,
  QueryEmployeeDto,
  QueryTeamDto,
  UpdateDepartmentDto,
  UpdateDesignationDto,
  UpdateEmployeeDocumentStatusDto,
  UpdateEmployeeDto,
  UpdateTeamDto,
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

  // --- Teams ---
  async createTeam(
    companyId: string,
    dto: CreateTeamDto,
    actor?: { id?: string; email?: string },
  ) {
    if (dto.departmentId) {
      const dept = await this.repository.findDepartmentById(companyId, dto.departmentId);
      if (!dept) throw new BadRequestException(`Department ${dto.departmentId} not found`);
    }

    if (dto.teamLeadId) {
      const lead = await this.repository.findEmployeeById(companyId, dto.teamLeadId);
      if (!lead) throw new BadRequestException(`Team lead employee ${dto.teamLeadId} not found`);
    }

    const team = await this.repository.createTeam(companyId, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'team.created',
      entity: 'team',
      entityId: team.id,
      after: { name: team.name, code: team.code },
    });

    return team;
  }

  async listTeams(companyId: string, query?: QueryTeamDto) {
    return this.repository.listTeams(companyId, query);
  }

  async getTeamById(companyId: string, id: string) {
    const team = await this.repository.findTeamById(companyId, id);
    if (!team) throw new NotFoundException(`Team with ID "${id}" not found`);
    return team;
  }

  async updateTeam(
    companyId: string,
    id: string,
    dto: UpdateTeamDto,
    actor?: { id?: string; email?: string },
  ) {
    await this.getTeamById(companyId, id);

    if (dto.departmentId) {
      const dept = await this.repository.findDepartmentById(companyId, dto.departmentId);
      if (!dept) throw new BadRequestException(`Department ${dto.departmentId} not found`);
    }

    if (dto.teamLeadId) {
      const lead = await this.repository.findEmployeeById(companyId, dto.teamLeadId);
      if (!lead) throw new BadRequestException(`Team lead employee ${dto.teamLeadId} not found`);
    }

    const updated = await this.repository.updateTeam(companyId, id, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'team.updated',
      entity: 'team',
      entityId: id,
      after: { name: updated.name, code: updated.code },
    });

    return updated;
  }

  async deleteTeam(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const team = await this.getTeamById(companyId, id);
    await this.repository.deleteTeam(companyId, id, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'team.deleted',
      entity: 'team',
      entityId: id,
      before: { name: team.name },
    });

    return { success: true, message: `Team "${team.name}" removed successfully` };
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

    if (dto.teamId) {
      const team = await this.repository.findTeamById(companyId, dto.teamId);
      if (!team) throw new BadRequestException(`Team ${dto.teamId} not found`);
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

    if (dto.teamId) {
      const team = await this.repository.findTeamById(companyId, dto.teamId);
      if (!team) throw new BadRequestException(`Team ${dto.teamId} not found`);
    }

    if (dto.managerId) {
      if (dto.managerId === id) {
        throw new BadRequestException('An employee cannot be their own reporting manager');
      }
      const manager = await this.repository.findEmployeeById(companyId, dto.managerId);
      if (!manager) throw new BadRequestException(`Manager ${dto.managerId} not found`);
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

  // --- Employee Documents ---
  async createEmployeeDocument(
    companyId: string,
    employeeId: string,
    dto: CreateEmployeeDocumentDto,
    actor?: { id?: string; email?: string },
  ) {
    await this.getEmployeeById(companyId, employeeId);
    const doc = await this.repository.createDocument(companyId, employeeId, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'employee_document.uploaded',
      entity: 'employee_document',
      entityId: doc.id,
      after: { documentType: doc.documentType, title: doc.title },
    });

    return doc;
  }

  async listEmployeeDocuments(companyId: string, employeeId: string) {
    await this.getEmployeeById(companyId, employeeId);
    return this.repository.listEmployeeDocuments(companyId, employeeId);
  }

  async updateEmployeeDocumentStatus(
    companyId: string,
    documentId: string,
    dto: UpdateEmployeeDocumentStatusDto,
    actor?: { id?: string; email?: string },
  ) {
    return this.repository.updateDocumentStatus(
      companyId,
      documentId,
      dto,
      actor?.email || actor?.id,
    );
  }

  async deleteEmployeeDocument(companyId: string, documentId: string) {
    return this.repository.deleteDocument(companyId, documentId);
  }

  // --- Hierarchy Tree ---
  async getHierarchyTree(companyId: string) {
    return this.repository.getHierarchyTree(companyId);
  }
}
