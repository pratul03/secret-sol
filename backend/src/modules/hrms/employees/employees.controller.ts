import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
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
import { EmployeesService } from './employees.service';

@ApiTags('HRMS - Employees & Org Structure')
@ApiBearerAuth()
@RequireFeature(FEATURE.HR_EMPLOYEE)
@Controller('api/v1/hrms')
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  // --- Departments ---
  @Post('departments')
  @ApiOperation({ summary: 'Create department' })
  @RequirePermission('hrms.departments.create')
  async createDepartment(
    @CompanyId() companyId: string,
    @Body() dto: CreateDepartmentDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.employeesService.createDepartment(companyId, dto, actor);
  }

  @Get('departments')
  @ApiOperation({ summary: 'List all departments' })
  @RequirePermission('hrms.departments.read')
  async listDepartments(@CompanyId() companyId: string) {
    return this.employeesService.listDepartments(companyId);
  }

  @Patch('departments/:id')
  @ApiOperation({ summary: 'Update department' })
  @RequirePermission('hrms.departments.update')
  async updateDepartment(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: UpdateDepartmentDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.employeesService.updateDepartment(companyId, id, dto, actor);
  }

  // --- Designations ---
  @Post('designations')
  @ApiOperation({ summary: 'Create designation' })
  @RequirePermission('hrms.designations.create')
  async createDesignation(
    @CompanyId() companyId: string,
    @Body() dto: CreateDesignationDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.employeesService.createDesignation(companyId, dto, actor);
  }

  @Get('designations')
  @ApiOperation({ summary: 'List all designations' })
  @RequirePermission('hrms.designations.read')
  async listDesignations(@CompanyId() companyId: string) {
    return this.employeesService.listDesignations(companyId);
  }

  @Patch('designations/:id')
  @ApiOperation({ summary: 'Update designation' })
  @RequirePermission('hrms.designations.update')
  async updateDesignation(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: UpdateDesignationDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.employeesService.updateDesignation(companyId, id, dto, actor);
  }

  // --- Teams ---
  @Post('teams')
  @ApiOperation({ summary: 'Create a team' })
  @RequirePermission('hrms.employees.create')
  async createTeam(
    @CompanyId() companyId: string,
    @Body() dto: CreateTeamDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.employeesService.createTeam(companyId, dto, actor);
  }

  @Get('teams')
  @ApiOperation({ summary: 'List teams' })
  @RequirePermission('hrms.employees.read')
  async listTeams(@CompanyId() companyId: string, @Query() query: QueryTeamDto) {
    return this.employeesService.listTeams(companyId, query);
  }

  @Get('teams/:id')
  @ApiOperation({ summary: 'Get team details' })
  @RequirePermission('hrms.employees.read')
  async getTeamById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.employeesService.getTeamById(companyId, id);
  }

  @Patch('teams/:id')
  @ApiOperation({ summary: 'Update team details' })
  @RequirePermission('hrms.employees.update')
  async updateTeam(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: UpdateTeamDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.employeesService.updateTeam(companyId, id, dto, actor);
  }

  @Delete('teams/:id')
  @ApiOperation({ summary: 'Soft delete team' })
  @RequirePermission('hrms.employees.delete')
  async deleteTeam(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.employeesService.deleteTeam(companyId, id, actor);
  }

  // --- Hierarchy Tree ---
  @Get('employees/hierarchy/tree')
  @ApiOperation({ summary: 'Get complete reporting manager hierarchy tree' })
  @RequirePermission('hrms.employees.read')
  async getHierarchyTree(@CompanyId() companyId: string) {
    return this.employeesService.getHierarchyTree(companyId);
  }

  // --- Employees ---
  @Post('employees')
  @ApiOperation({ summary: 'Create employee record' })
  @RequirePermission('hrms.employees.create')
  async createEmployee(
    @CompanyId() companyId: string,
    @Body() dto: CreateEmployeeDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.employeesService.createEmployee(companyId, dto, actor);
  }

  @Get('employees')
  @ApiOperation({ summary: 'List employees with pagination and filters' })
  @RequirePermission('hrms.employees.read')
  async listEmployees(@CompanyId() companyId: string, @Query() query: QueryEmployeeDto) {
    return this.employeesService.listEmployees(companyId, query);
  }

  @Get('employees/:id')
  @ApiOperation({ summary: 'Get employee profile by ID' })
  @RequirePermission('hrms.employees.read')
  async getEmployeeById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.employeesService.getEmployeeById(companyId, id);
  }

  @Patch('employees/:id')
  @ApiOperation({ summary: 'Update employee profile' })
  @RequirePermission('hrms.employees.update')
  async updateEmployee(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: UpdateEmployeeDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.employeesService.updateEmployee(companyId, id, dto, actor);
  }

  @Delete('employees/:id')
  @ApiOperation({ summary: 'Soft delete employee profile' })
  @RequirePermission('hrms.employees.delete')
  async deleteEmployee(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.employeesService.deleteEmployee(companyId, id, actor);
  }

  // --- Employee Documents ---
  @Post('employees/:id/documents')
  @ApiOperation({ summary: 'Upload/attach employee document' })
  @RequirePermission('hrms.employees.update')
  async createEmployeeDocument(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: CreateEmployeeDocumentDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.employeesService.createEmployeeDocument(companyId, id, dto, actor);
  }

  @Get('employees/:id/documents')
  @ApiOperation({ summary: 'List employee documents' })
  @RequirePermission('hrms.employees.read')
  async listEmployeeDocuments(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.employeesService.listEmployeeDocuments(companyId, id);
  }

  @Patch('employees/:id/documents/:docId/status')
  @ApiOperation({ summary: 'Update document verification status' })
  @RequirePermission('hrms.employees.update')
  async updateDocumentStatus(
    @CompanyId() companyId: string,
    @Param('docId') docId: string,
    @Body() dto: UpdateEmployeeDocumentStatusDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.employeesService.updateEmployeeDocumentStatus(companyId, docId, dto, actor);
  }

  @Delete('employees/:id/documents/:docId')
  @ApiOperation({ summary: 'Delete employee document' })
  @RequirePermission('hrms.employees.delete')
  async deleteDocument(@CompanyId() companyId: string, @Param('docId') docId: string) {
    return this.employeesService.deleteEmployeeDocument(companyId, docId);
  }
}
