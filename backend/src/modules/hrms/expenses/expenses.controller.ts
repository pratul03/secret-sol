import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import {
  CreateExpenseCategoryDto,
  CreateExpenseClaimDto,
  QueryExpenseClaimDto,
  RejectExpenseClaimDto,
} from './dto';
import { ExpensesService } from './expenses.service';

@ApiTags('HRMS - Expenses & Reimbursements')
@ApiBearerAuth()
@RequireFeature(FEATURE.HR_EMPLOYEE)
@Controller('api/v1/hrms/expenses')
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Post('categories')
  @ApiOperation({ summary: 'Create an expense category' })
  @RequirePermission('hrms.expenses.categories.create')
  async createCategory(
    @CompanyId() companyId: string,
    @Body() dto: CreateExpenseCategoryDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.expensesService.createCategory(companyId, dto, actor);
  }

  @Get('categories')
  @ApiOperation({ summary: 'List all active expense categories' })
  @RequirePermission('hrms.expenses.categories.read')
  async listCategories(@CompanyId() companyId: string) {
    return this.expensesService.listCategories(companyId);
  }

  @Post('claims')
  @ApiOperation({ summary: 'Submit an employee expense claim' })
  @RequirePermission('hrms.expenses.claims.create')
  async createClaim(
    @CompanyId() companyId: string,
    @Body() dto: CreateExpenseClaimDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.expensesService.createClaim(companyId, dto, actor);
  }

  @Get('claims')
  @ApiOperation({ summary: 'List expense claims with filtering' })
  @RequirePermission('hrms.expenses.claims.read')
  async listClaims(@CompanyId() companyId: string, @Query() query: QueryExpenseClaimDto) {
    return this.expensesService.listClaims(companyId, query);
  }

  @Get('claims/:id')
  @ApiOperation({ summary: 'Get expense claim details by ID' })
  @RequirePermission('hrms.expenses.claims.read')
  async getClaimById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.expensesService.getClaimById(companyId, id);
  }

  @Post('claims/:id/approve')
  @ApiOperation({ summary: 'Approve an expense claim' })
  @RequirePermission('hrms.expenses.claims.approve')
  async approveClaim(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.expensesService.approveClaim(companyId, id, actor);
  }

  @Post('claims/:id/reject')
  @ApiOperation({ summary: 'Reject an expense claim with reason' })
  @RequirePermission('hrms.expenses.claims.approve')
  async rejectClaim(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: RejectExpenseClaimDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.expensesService.rejectClaim(companyId, id, dto, actor);
  }

  @Post('claims/:id/pay')
  @ApiOperation({ summary: 'Mark an approved claim as paid / reimbursed' })
  @RequirePermission('hrms.expenses.claims.pay')
  async markAsPaid(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.expensesService.markAsPaid(companyId, id, actor);
  }
}
