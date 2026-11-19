import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuditService } from '@/core/audit/audit.service';
import { EventBusService, GenericDomainEvent } from '@/core/events';
import { AccountingRepository } from './accounting.repository';
import {
  AccountType,
  CreateAccountDto,
  CreateFiscalYearDto,
  CreateJournalEntryDto,
  QueryAccountsDto,
  QueryGeneralLedgerDto,
  QueryJournalEntriesDto,
  UpdateAccountDto,
} from './dto';

@Injectable()
export class AccountingService {
  constructor(
    private readonly repository: AccountingRepository,
    private readonly auditService: AuditService,
    private readonly eventBus: EventBusService,
  ) {}

  // ===================== ACCOUNTS =====================

  async createAccount(
    companyId: string,
    dto: CreateAccountDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findAccountByCode(companyId, dto.code);
    if (existing) {
      throw new ConflictException(`Account with code "${dto.code}" already exists`);
    }

    const account = await this.repository.createAccount(companyId, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'accounting.account.created',
      entity: 'account',
      entityId: account.id,
      after: { code: account.code, name: account.name, type: account.type },
    });

    return account;
  }

  async updateAccount(
    companyId: string,
    id: string,
    dto: UpdateAccountDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findAccountById(companyId, id);
    if (!existing) {
      throw new NotFoundException(`Account ${id} not found`);
    }

    await this.repository.updateAccount(companyId, id, dto);
    const updated = await this.repository.findAccountById(companyId, id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'accounting.account.updated',
      entity: 'account',
      entityId: id,
      before: { name: existing.name, description: existing.description },
      after: { name: updated?.name, description: updated?.description },
    });

    return updated;
  }

  async getAccountById(companyId: string, id: string) {
    const account = await this.repository.findAccountById(companyId, id);
    if (!account) {
      throw new NotFoundException(`Account ${id} not found`);
    }
    return account;
  }

  async listAccounts(companyId: string, query: QueryAccountsDto) {
    return this.repository.listAccounts(companyId, query);
  }

  async seedDefaultAccounts(companyId: string, actor?: { id?: string; email?: string }) {
    const defaultAccounts: CreateAccountDto[] = [
      { code: '1010', name: 'Cash on Hand', type: AccountType.ASSET, currency: 'INR' },
      { code: '1020', name: 'Bank Accounts', type: AccountType.ASSET, currency: 'INR' },
      {
        code: '1030',
        name: 'Accounts Receivable (Debtors)',
        type: AccountType.ASSET,
        currency: 'INR',
      },
      { code: '1040', name: 'Inventory Asset', type: AccountType.ASSET, currency: 'INR' },
      {
        code: '2010',
        name: 'Accounts Payable (Creditors)',
        type: AccountType.LIABILITY,
        currency: 'INR',
      },
      {
        code: '2020',
        name: 'GST Output Tax Payable',
        type: AccountType.LIABILITY,
        currency: 'INR',
      },
      { code: '2025', name: 'GST Input Tax Credit', type: AccountType.ASSET, currency: 'INR' },
      { code: '2030', name: 'PF & ESI Payable', type: AccountType.LIABILITY, currency: 'INR' },
      {
        code: '3010',
        name: "Owner's Equity / Share Capital",
        type: AccountType.EQUITY,
        currency: 'INR',
      },
      { code: '3020', name: 'Retained Earnings', type: AccountType.EQUITY, currency: 'INR' },
      { code: '4010', name: 'Sales Revenue', type: AccountType.REVENUE, currency: 'INR' },
      { code: '4020', name: 'Other Income', type: AccountType.REVENUE, currency: 'INR' },
      {
        code: '5010',
        name: 'Cost of Goods Sold (COGS)',
        type: AccountType.EXPENSE,
        currency: 'INR',
      },
      {
        code: '5020',
        name: 'Salaries & Wages Expense',
        type: AccountType.EXPENSE,
        currency: 'INR',
      },
      { code: '5030', name: 'Rent Expense', type: AccountType.EXPENSE, currency: 'INR' },
      {
        code: '5040',
        name: 'Office Supplies & Utilities',
        type: AccountType.EXPENSE,
        currency: 'INR',
      },
    ];

    const results = [];
    for (const acc of defaultAccounts) {
      const existing = await this.repository.findAccountByCode(companyId, acc.code);
      if (!existing) {
        const created = await this.repository.createAccount(companyId, acc);
        results.push(created);
      }
    }

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'accounting.chart_of_accounts.seeded',
      entity: 'account',
      entityId: companyId,
      after: { seededCount: results.length },
    });

    return {
      message: `Seeded ${results.length} standard accounts`,
      accounts: results,
    };
  }

  // ===================== JOURNAL ENTRIES =====================

  async createJournalEntry(
    companyId: string,
    dto: CreateJournalEntryDto,
    actor?: { id?: string; email?: string },
  ) {
    // Validate double entry debits == credits
    const totalDebit = dto.lines.reduce((sum, l) => sum + Number(l.debit || 0), 0);
    const totalCredit = dto.lines.reduce((sum, l) => sum + Number(l.credit || 0), 0);

    if (Math.abs(totalDebit - totalCredit) > 0.001) {
      throw new BadRequestException(
        `Double-entry imbalance: Total Debits (${totalDebit.toFixed(2)}) must equal Total Credits (${totalCredit.toFixed(2)})`,
      );
    }

    if (totalDebit <= 0) {
      throw new BadRequestException('Journal entry amount must be greater than zero');
    }

    // Verify all accounts exist and belong to company
    for (const line of dto.lines) {
      const acc = await this.repository.findAccountById(companyId, line.accountId);
      if (!acc) {
        throw new NotFoundException(`Account ${line.accountId} not found in this company`);
      }
    }

    const entry = await this.repository.createJournalEntry(companyId, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'accounting.journal_entry.created',
      entity: 'journal_entry',
      entityId: entry.id,
      after: {
        entryNumber: entry.entryNumber,
        totalDebit: entry.totalDebit,
        linesCount: entry.lines.length,
      },
    });

    return entry;
  }

  async postJournalEntry(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const posted = await this.repository.postJournalEntry(companyId, id, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'accounting.journal_entry.posted',
      entity: 'journal_entry',
      entityId: id,
      after: { status: 'POSTED', postedAt: posted.postedAt },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'accounting.journal_entry.posted',
        companyId,
        aggregateId: id,
        aggregateType: 'journal_entry',
        payload: { entryNumber: posted.entryNumber, totalDebit: posted.totalDebit },
      }),
    );

    return posted;
  }

  async voidJournalEntry(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const voided = await this.repository.voidJournalEntry(companyId, id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'accounting.journal_entry.voided',
      entity: 'journal_entry',
      entityId: id,
      after: { status: 'VOID' },
    });

    return voided;
  }

  async getJournalEntryById(companyId: string, id: string) {
    const entry = await this.repository.findJournalEntryById(companyId, id);
    if (!entry) {
      throw new NotFoundException(`Journal entry ${id} not found`);
    }
    return entry;
  }

  async listJournalEntries(companyId: string, query: QueryJournalEntriesDto) {
    return this.repository.listJournalEntries(companyId, query);
  }

  // ===================== REPORTS =====================

  async getGeneralLedger(companyId: string, query: QueryGeneralLedgerDto) {
    return this.repository.getGeneralLedger(companyId, query);
  }

  async getTrialBalance(companyId: string) {
    return this.repository.getTrialBalance(companyId);
  }

  async getProfitAndLoss(companyId: string, fromDate?: string, toDate?: string) {
    return this.repository.getProfitAndLoss(companyId, fromDate, toDate);
  }

  async getBalanceSheet(companyId: string) {
    return this.repository.getBalanceSheet(companyId);
  }

  async getGstSummary(companyId: string, fromDate?: string, toDate?: string) {
    return this.repository.getGstSummary(companyId, fromDate, toDate);
  }

  // ===================== FISCAL YEARS =====================

  async createFiscalYear(
    companyId: string,
    dto: CreateFiscalYearDto,
    actor?: { id?: string; email?: string },
  ) {
    const year = await this.repository.createFiscalYear(companyId, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'accounting.fiscal_year.created',
      entity: 'fiscal_year',
      entityId: year.id,
      after: { name: year.name, startDate: year.startDate, endDate: year.endDate },
    });

    return year;
  }

  async listFiscalYears(companyId: string) {
    return this.repository.listFiscalYears(companyId);
  }

  async closeFiscalYear(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    await this.repository.closeFiscalYear(companyId, id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'accounting.fiscal_year.closed',
      entity: 'fiscal_year',
      entityId: id,
      after: { isClosed: true },
    });

    return { message: 'Fiscal year closed and locked successfully' };
  }
}
