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
  CreateAccountDto,
  CreateFiscalYearDto,
  CreateJournalEntryDto,
  QueryAccountsDto,
  QueryGeneralLedgerDto,
  QueryJournalEntriesDto,
  UpdateAccountDto,
} from './dto';
import { AccountingService } from './accounting.service';

@ApiTags('ERP - Accounting')
@ApiBearerAuth()
@RequireFeature(FEATURE.ACCOUNTING)
@Controller('api/v1/accounting')
export class AccountingController {
  constructor(private readonly accountingService: AccountingService) {}

  // ===================== ACCOUNTS =====================

  @Post('accounts')
  @ApiOperation({ summary: 'Create a new ledger account' })
  @RequirePermission('accounting.accounts.create')
  async createAccount(
    @CompanyId() companyId: string,
    @Body() dto: CreateAccountDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.accountingService.createAccount(companyId, dto, actor);
  }

  @Post('accounts/seed')
  @ApiOperation({ summary: 'Seed standard default Chart of Accounts' })
  @RequirePermission('accounting.accounts.create')
  async seedDefaultAccounts(
    @CompanyId() companyId: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.accountingService.seedDefaultAccounts(companyId, actor);
  }

  @Get('accounts')
  @ApiOperation({ summary: 'List ledger accounts' })
  @RequirePermission('accounting.accounts.read')
  async listAccounts(@CompanyId() companyId: string, @Query() query: QueryAccountsDto) {
    return this.accountingService.listAccounts(companyId, query);
  }

  @Get('accounts/:id')
  @ApiOperation({ summary: 'Get account details by ID' })
  @RequirePermission('accounting.accounts.read')
  async getAccountById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.accountingService.getAccountById(companyId, id);
  }

  @Put('accounts/:id')
  @ApiOperation({ summary: 'Update account details' })
  @RequirePermission('accounting.accounts.update')
  async updateAccount(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: UpdateAccountDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.accountingService.updateAccount(companyId, id, dto, actor);
  }

  // ===================== JOURNAL ENTRIES =====================

  @Post('journal-entries')
  @ApiOperation({ summary: 'Create a double-entry journal entry (draft)' })
  @RequirePermission('accounting.journals.create')
  async createJournalEntry(
    @CompanyId() companyId: string,
    @Body() dto: CreateJournalEntryDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.accountingService.createJournalEntry(companyId, dto, actor);
  }

  @Get(['journal-entries', 'journals'])
  @ApiOperation({ summary: 'List journal entries with pagination and filters' })
  @RequirePermission('accounting.journals.read')
  async listJournalEntries(@CompanyId() companyId: string, @Query() query: QueryJournalEntriesDto) {
    return this.accountingService.listJournalEntries(companyId, query);
  }

  @Get('journal-entries/:id')
  @ApiOperation({ summary: 'Get journal entry details by ID' })
  @RequirePermission('accounting.journals.read')
  async getJournalEntryById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.accountingService.getJournalEntryById(companyId, id);
  }

  @Post('journal-entries/:id/post')
  @ApiOperation({ summary: 'Post journal entry and update account balances' })
  @RequirePermission('accounting.journals.post')
  async postJournalEntry(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.accountingService.postJournalEntry(companyId, id, actor);
  }

  @Post('journal-entries/:id/void')
  @ApiOperation({ summary: 'Void a journal entry and reverse balance impact' })
  @RequirePermission('accounting.journals.post')
  async voidJournalEntry(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.accountingService.voidJournalEntry(companyId, id, actor);
  }

  // ===================== REPORTS =====================

  @Get('reports/general-ledger')
  @ApiOperation({ summary: 'Query General Ledger report' })
  @RequirePermission('accounting.reports.read')
  async getGeneralLedger(@CompanyId() companyId: string, @Query() query: QueryGeneralLedgerDto) {
    return this.accountingService.getGeneralLedger(companyId, query);
  }

  @Get('reports/trial-balance')
  @ApiOperation({ summary: 'Calculate real-time Trial Balance report' })
  @RequirePermission('accounting.reports.read')
  async getTrialBalance(@CompanyId() companyId: string) {
    return this.accountingService.getTrialBalance(companyId);
  }

  @Get('reports/profit-and-loss')
  @ApiOperation({ summary: 'Generate Profit and Loss (Income Statement) report' })
  @RequirePermission('accounting.reports.read')
  async getProfitAndLoss(
    @CompanyId() companyId: string,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
  ) {
    return this.accountingService.getProfitAndLoss(companyId, fromDate, toDate);
  }

  @Get('reports/balance-sheet')
  @ApiOperation({ summary: 'Generate Balance Sheet report' })
  @RequirePermission('accounting.reports.read')
  async getBalanceSheet(@CompanyId() companyId: string) {
    return this.accountingService.getBalanceSheet(companyId);
  }

  @Get('reports/gst-summary')
  @ApiOperation({ summary: 'Generate GST Summary (GSTR-1 outward & GSTR-3B inward ITC)' })
  @RequirePermission('accounting.reports.read')
  async getGstSummary(
    @CompanyId() companyId: string,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
  ) {
    return this.accountingService.getGstSummary(companyId, fromDate, toDate);
  }

  // ===================== FISCAL YEARS =====================

  @Post('fiscal-years')
  @ApiOperation({ summary: 'Create a fiscal year' })
  @RequirePermission('accounting.fiscal_years.create')
  async createFiscalYear(
    @CompanyId() companyId: string,
    @Body() dto: CreateFiscalYearDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.accountingService.createFiscalYear(companyId, dto, actor);
  }

  @Get('fiscal-years')
  @ApiOperation({ summary: 'List all fiscal years' })
  @RequirePermission('accounting.fiscal_years.read')
  async listFiscalYears(@CompanyId() companyId: string) {
    return this.accountingService.listFiscalYears(companyId);
  }

  @Post('fiscal-years/:id/close')
  @ApiOperation({ summary: 'Close and lock a fiscal year' })
  @RequirePermission('accounting.fiscal_years.close')
  async closeFiscalYear(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.accountingService.closeFiscalYear(companyId, id, actor);
  }
}
