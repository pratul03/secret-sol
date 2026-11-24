import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import {
  AssignSalaryStructureDto,
  CreatePayrollRunDto,
  CreateSalaryStructureDto,
  QueryPayrollRunDto,
  QueryPayslipDto,
  UpdatePayrollGlobalConfigDto,
} from './dto';
import { PayrollService } from './payroll.service';

@ApiTags('HRMS - Payroll & Salary')
@ApiBearerAuth()
@RequireFeature(FEATURE.HR_PAYROLL)
@Controller('api/v1/hrms/payroll')
export class PayrollController {
  constructor(private readonly payrollService: PayrollService) {}

  // --- Salary Structures ---
  @Post('structures')
  @ApiOperation({ summary: 'Create salary structure template' })
  @RequirePermission('hrms.payroll.manage')
  async createSalaryStructure(
    @CompanyId() companyId: string,
    @Body() dto: CreateSalaryStructureDto,
  ) {
    return this.payrollService.createSalaryStructure(companyId, dto);
  }

  @Get('structures')
  @ApiOperation({ summary: 'List salary structure templates' })
  @RequirePermission('hrms.payroll.manage')
  async listSalaryStructures(@CompanyId() companyId: string) {
    return this.payrollService.listSalaryStructures(companyId);
  }

  @Post('assign')
  @ApiOperation({ summary: 'Assign salary structure to employee' })
  @RequirePermission('hrms.payroll.manage')
  async assignSalaryStructure(
    @CompanyId() companyId: string,
    @Body() dto: AssignSalaryStructureDto,
  ) {
    return this.payrollService.assignSalaryStructure(companyId, dto);
  }

  // --- Payroll Runs ---
  @Post('runs')
  @ApiOperation({ summary: 'Initiate monthly payroll run' })
  @RequirePermission('hrms.payroll.run')
  async createPayrollRun(
    @CompanyId() companyId: string,
    @Body() dto: CreatePayrollRunDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.payrollService.createPayrollRun(companyId, dto, actor);
  }

  @Get('runs')
  @ApiOperation({ summary: 'List monthly payroll runs' })
  @RequirePermission('hrms.payroll.read')
  async listPayrollRuns(@CompanyId() companyId: string, @Query() query: QueryPayrollRunDto) {
    return this.payrollService.listPayrollRuns(companyId, query);
  }

  @Get('runs/:id')
  @ApiOperation({ summary: 'Get payroll run summary by ID' })
  @RequirePermission('hrms.payroll.read')
  async getPayrollRunById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.payrollService.getPayrollRunById(companyId, id);
  }

  @Post('runs/:id/process')
  @ApiOperation({ summary: 'Compute statutory deductions and generate payslips' })
  @RequirePermission('hrms.payroll.run')
  async processPayrollRun(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.payrollService.processPayrollRun(companyId, id, actor);
  }

  @Post('runs/:id/approve')
  @ApiOperation({ summary: 'Approve payroll run for disbursement' })
  @RequirePermission('hrms.payroll.approve')
  async approvePayrollRun(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.payrollService.approvePayrollRun(companyId, id, actor);
  }

  // --- Payslips ---
  @Get('payslips')
  @ApiOperation({ summary: 'List generated payslips with filters' })
  @RequirePermission('hrms.payroll.read')
  async listPayslips(@CompanyId() companyId: string, @Query() query: QueryPayslipDto) {
    return this.payrollService.listPayslips(companyId, query);
  }

  @Get('payslips/:id')
  @ApiOperation({ summary: 'Get payslip breakdown by ID' })
  @RequirePermission('hrms.payroll.read')
  async getPayslipById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.payrollService.getPayslipById(companyId, id);
  }

  // --- Global Formula Config ---
  @Get('config')
  @ApiOperation({ summary: 'Get global payroll percentage and formula configuration' })
  @RequirePermission('hrms.payroll.read')
  async getGlobalConfig(@CompanyId() companyId: string) {
    return this.payrollService.getGlobalConfig(companyId);
  }

  @Put('config')
  @ApiOperation({ summary: 'Update global payroll percentage and formula configuration' })
  @RequirePermission('hrms.payroll.manage')
  async updateGlobalConfig(
    @CompanyId() companyId: string,
    @Body() dto: UpdatePayrollGlobalConfigDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.payrollService.updateGlobalConfig(companyId, dto, actor);
  }
}
