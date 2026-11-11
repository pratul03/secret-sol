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
  CreateEmployeeDto,
  QueryEmployeeDto,
  UpdateDepartmentDto,
  UpdateDesignationDto,
  UpdateEmployeeDto,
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
}
