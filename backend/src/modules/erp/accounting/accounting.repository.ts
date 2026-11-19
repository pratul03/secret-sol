import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import {
  CreateAccountDto,
  CreateFiscalYearDto,
  CreateJournalEntryDto,
  QueryAccountsDto,
  QueryGeneralLedgerDto,
  QueryJournalEntriesDto,
  UpdateAccountDto,
} from './dto';

@Injectable()
export class AccountingRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  // ===================== ACCOUNTS =====================

  async createAccount(companyId: string, dto: CreateAccountDto) {
    return this.prisma.account.create({
      data: {
        companyId,
        code: dto.code,
        name: dto.name,
        type: dto.type,
        parentId: dto.parentId,
        currency: dto.currency ?? 'INR',
        description: dto.description,
      },
    });
  }

  async updateAccount(companyId: string, id: string, dto: UpdateAccountDto) {
    return this.prisma.account.updateMany({
      where: { id, companyId, deletedAt: null },
      data: {
        ...(dto.name ? { name: dto.name } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });
  }

  async findAccountById(companyId: string, id: string) {
    return this.prisma.account.findFirst({
      where: { id, companyId, deletedAt: null },
      include: {
        children: { where: { deletedAt: null } },
      },
    });
  }

  async findAccountByCode(companyId: string, code: string) {
    return this.prisma.account.findFirst({
      where: { code, companyId, deletedAt: null },
    });
  }

  async listAccounts(companyId: string, query: QueryAccountsDto) {
    const where: Prisma.AccountWhereInput = {
      companyId,
      deletedAt: null,
      ...(query.type ? { type: query.type } : {}),
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search, mode: 'insensitive' } },
              { code: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    return this.prisma.account.findMany({
      where,
      orderBy: { code: 'asc' },
    });
  }

  // ===================== JOURNAL ENTRIES =====================

  async createJournalEntry(companyId: string, dto: CreateJournalEntryDto, createdBy?: string) {
    const entryNumber =
      dto.entryNumber || `JV-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const totalDebit = dto.lines.reduce((sum, l) => sum + Number(l.debit || 0), 0);
    const totalCredit = dto.lines.reduce((sum, l) => sum + Number(l.credit || 0), 0);

    return this.prisma.$transaction(async (tx) => {
      const entry = await tx.journalEntry.create({
        data: {
          companyId,
          entryNumber,
          date: new Date(dto.date),
          referenceType: dto.referenceType || 'MANUAL',
          referenceId: dto.referenceId,
          description: dto.description,
          status: 'DRAFT',
          totalDebit: new Prisma.Decimal(totalDebit),
          totalCredit: new Prisma.Decimal(totalCredit),
          createdBy,
          lines: {
            create: dto.lines.map((l) => ({
              companyId,
              accountId: l.accountId,
              description: l.description,
              debit: new Prisma.Decimal(l.debit),
              credit: new Prisma.Decimal(l.credit),
            })),
          },
        },
        include: {
          lines: {
            include: { account: true },
          },
        },
      });

      return entry;
    });
  }

  async postJournalEntry(companyId: string, id: string, postedBy?: string) {
    return this.prisma.$transaction(async (tx) => {
      const entry = await tx.journalEntry.findFirst({
        where: { id, companyId },
        include: { lines: true },
      });

      if (!entry) {
        throw new Error('Journal entry not found');
      }

      if (entry.status === 'POSTED') {
        throw new Error('Journal entry is already posted');
      }

      // Update account balances
      for (const line of entry.lines) {
        const netChange = Number(line.debit) - Number(line.credit);
        // For Assets and Expenses, Debit increases balance (+). For Liabilities, Equity, Revenue, Credit increases balance (-).
        const account = await tx.account.findUnique({ where: { id: line.accountId } });
        if (account) {
          const isDebitNormal = account.type === 'ASSET' || account.type === 'EXPENSE';
          const balanceAdjustment = isDebitNormal ? netChange : -netChange;

          await tx.account.update({
            where: { id: account.id },
            data: {
              balance: {
                increment: new Prisma.Decimal(balanceAdjustment),
              },
            },
          });
        }
      }

      const updated = await tx.journalEntry.update({
        where: { id },
        data: {
          status: 'POSTED',
          postedAt: new Date(),
          postedBy,
        },
        include: {
          lines: {
            include: { account: true },
          },
        },
      });

      return updated;
    });
  }

  async voidJournalEntry(companyId: string, id: string) {
    return this.prisma.$transaction(async (tx) => {
      const entry = await tx.journalEntry.findFirst({
        where: { id, companyId },
        include: { lines: true },
      });

      if (!entry) {
        throw new Error('Journal entry not found');
      }

      if (entry.status === 'POSTED') {
        // Reverse account balances
        for (const line of entry.lines) {
          const netChange = Number(line.debit) - Number(line.credit);
          const account = await tx.account.findUnique({ where: { id: line.accountId } });
          if (account) {
            const isDebitNormal = account.type === 'ASSET' || account.type === 'EXPENSE';
            const balanceAdjustment = isDebitNormal ? -netChange : netChange;

            await tx.account.update({
              where: { id: account.id },
              data: {
                balance: {
                  increment: new Prisma.Decimal(balanceAdjustment),
                },
              },
            });
          }
        }
      }

      return tx.journalEntry.update({
        where: { id },
        data: { status: 'VOID' },
      });
    });
  }

  async findJournalEntryById(companyId: string, id: string) {
    return this.prisma.journalEntry.findFirst({
      where: { id, companyId },
      include: {
        lines: {
          include: { account: true },
        },
      },
    });
  }

  async listJournalEntries(companyId: string, query: QueryJournalEntriesDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.JournalEntryWhereInput = {
      companyId,
      ...(query.status ? { status: query.status } : {}),
      ...(query.referenceType ? { referenceType: query.referenceType } : {}),
      ...(query.fromDate || query.toDate
        ? {
            date: {
              ...(query.fromDate ? { gte: new Date(query.fromDate) } : {}),
              ...(query.toDate ? { lte: new Date(query.toDate) } : {}),
            },
          }
        : {}),
    };

    const [total, data] = await Promise.all([
      this.prisma.journalEntry.count({ where }),
      this.prisma.journalEntry.findMany({
        where,
        skip,
        take: limit,
        orderBy: { date: 'desc' },
        include: {
          lines: {
            include: { account: true },
          },
        },
      }),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // ===================== REPORTS =====================

  async getGeneralLedger(companyId: string, query: QueryGeneralLedgerDto) {
    const where: Prisma.JournalLineWhereInput = {
      companyId,
      journalEntry: {
        status: 'POSTED',
        ...(query.fromDate || query.toDate
          ? {
              date: {
                ...(query.fromDate ? { gte: new Date(query.fromDate) } : {}),
                ...(query.toDate ? { lte: new Date(query.toDate) } : {}),
              },
            }
          : {}),
      },
      ...(query.accountId ? { accountId: query.accountId } : {}),
    };

    const lines = await this.prisma.journalLine.findMany({
      where,
      orderBy: [{ journalEntry: { date: 'asc' } }, { createdAt: 'asc' }],
      include: {
        account: true,
        journalEntry: {
          select: {
            id: true,
            entryNumber: true,
            date: true,
            referenceType: true,
            referenceId: true,
            description: true,
          },
        },
      },
    });

    return lines;
  }

  async getTrialBalance(companyId: string) {
    const accounts = await this.prisma.account.findMany({
      where: { companyId, deletedAt: null },
      orderBy: { code: 'asc' },
    });

    let totalDebit = 0;
    let totalCredit = 0;

    const report = accounts.map((acc) => {
      const balance = Number(acc.balance);
      const isDebitNormal = acc.type === 'ASSET' || acc.type === 'EXPENSE';

      let debit = 0;
      let credit = 0;

      if (isDebitNormal) {
        if (balance >= 0) {
          debit = balance;
        } else {
          credit = Math.abs(balance);
        }
      } else {
        if (balance >= 0) {
          credit = balance;
        } else {
          debit = Math.abs(balance);
        }
      }

      totalDebit += debit;
      totalCredit += credit;

      return {
        id: acc.id,
        code: acc.code,
        name: acc.name,
        type: acc.type,
        debit,
        credit,
      };
    });

    return {
      accounts: report,
      totalDebit,
      totalCredit,
      isBalanced: Math.abs(totalDebit - totalCredit) < 0.01,
    };
  }

  // ===================== FISCAL YEARS =====================

  async createFiscalYear(companyId: string, dto: CreateFiscalYearDto) {
    return this.prisma.fiscalYear.create({
      data: {
        companyId,
        name: dto.name,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        isClosed: dto.isClosed ?? false,
      },
    });
  }

  async listFiscalYears(companyId: string) {
    return this.prisma.fiscalYear.findMany({
      where: { companyId },
      orderBy: { startDate: 'desc' },
    });
  }

  async closeFiscalYear(companyId: string, id: string) {
    return this.prisma.fiscalYear.updateMany({
      where: { id, companyId },
      data: { isClosed: true },
    });
  }

  // ===================== FINANCIAL STATEMENTS =====================

  async getProfitAndLoss(companyId: string, fromDate?: string, toDate?: string) {
    const whereCondition: Prisma.JournalLineWhereInput = {
      companyId,
      journalEntry: {
        status: 'POSTED',
        ...(fromDate || toDate
          ? {
              date: {
                ...(fromDate ? { gte: new Date(fromDate) } : {}),
                ...(toDate ? { lte: new Date(toDate) } : {}),
              },
            }
          : {}),
      },
      account: {
        type: { in: ['REVENUE', 'EXPENSE'] },
      },
    };

    const lines = await this.prisma.journalLine.findMany({
      where: whereCondition,
      include: { account: true },
    });

    const revenueMap = new Map<string, { code: string; name: string; amount: number }>();
    const expenseMap = new Map<string, { code: string; name: string; amount: number }>();

    let totalRevenue = 0;
    let totalExpense = 0;

    for (const line of lines) {
      const acc = line.account;
      const net = Number(line.credit) - Number(line.debit);
      if (acc.type === 'REVENUE') {
        const current = revenueMap.get(acc.id) || { code: acc.code, name: acc.name, amount: 0 };
        current.amount += net;
        revenueMap.set(acc.id, current);
        totalRevenue += net;
      } else {
        const expNet = Number(line.debit) - Number(line.credit);
        const current = expenseMap.get(acc.id) || { code: acc.code, name: acc.name, amount: 0 };
        current.amount += expNet;
        expenseMap.set(acc.id, current);
        totalExpense += expNet;
      }
    }

    const netProfit = totalRevenue - totalExpense;

    return {
      totalRevenue,
      totalExpense,
      netProfit,
      revenueBreakdown: Array.from(revenueMap.values()),
      expenseBreakdown: Array.from(expenseMap.values()),
    };
  }

  async getBalanceSheet(companyId: string) {
    const accounts = await this.prisma.account.findMany({
      where: { companyId, deletedAt: null },
      orderBy: { code: 'asc' },
    });

    const assets = [];
    const liabilities = [];
    const equity = [];

    let totalAssets = 0;
    let totalLiabilities = 0;
    let totalEquity = 0;

    for (const acc of accounts) {
      const bal = Number(acc.balance);
      if (acc.type === 'ASSET') {
        assets.push({ id: acc.id, code: acc.code, name: acc.name, balance: bal });
        totalAssets += bal;
      } else if (acc.type === 'LIABILITY') {
        liabilities.push({ id: acc.id, code: acc.code, name: acc.name, balance: bal });
        totalLiabilities += bal;
      } else if (acc.type === 'EQUITY') {
        equity.push({ id: acc.id, code: acc.code, name: acc.name, balance: bal });
        totalEquity += bal;
      }
    }

    return {
      assets,
      totalAssets,
      liabilities,
      totalLiabilities,
      equity,
      totalEquity,
      totalLiabilitiesAndEquity: totalLiabilities + totalEquity,
      isBalanced: Math.abs(totalAssets - (totalLiabilities + totalEquity)) < 0.01,
    };
  }

  async getGstSummary(companyId: string, fromDate?: string, toDate?: string) {
    const dateFilter =
      fromDate || toDate
        ? {
            invoiceDate: {
              ...(fromDate ? { gte: new Date(fromDate) } : {}),
              ...(toDate ? { lte: new Date(toDate) } : {}),
            },
          }
        : {};

    const [invoices, bills] = await Promise.all([
      this.prisma.salesInvoice.findMany({
        where: {
          companyId,
          status: { in: ['PAID', 'PARTIALLY_PAID', 'ISSUED'] },
          ...dateFilter,
        },
        select: { subtotal: true, taxTotal: true, grandTotal: true },
      }),
      this.prisma.vendorBill.findMany({
        where: {
          companyId,
          status: { in: ['APPROVED', 'PAID', 'PARTIALLY_PAID'] },
          ...(fromDate || toDate
            ? {
                billDate: {
                  ...(fromDate ? { gte: new Date(fromDate) } : {}),
                  ...(toDate ? { lte: new Date(toDate) } : {}),
                },
              }
            : {}),
        },
        select: { subtotal: true, taxTotal: true, grandTotal: true },
      }),
    ]);

    const outwardTaxable = invoices.reduce((sum, inv) => sum + Number(inv.subtotal), 0);
    const outwardGst = invoices.reduce((sum, inv) => sum + Number(inv.taxTotal), 0);
    const inwardTaxable = bills.reduce((sum, b) => sum + Number(b.subtotal), 0);
    const inwardGstItc = bills.reduce((sum, b) => sum + Number(b.taxTotal), 0);
    const netGstPayable = Math.max(0, outwardGst - inwardGstItc);
    const itcCarryForward = Math.max(0, inwardGstItc - outwardGst);

    return {
      outwardSupplies: {
        taxableValue: outwardTaxable,
        gstAmount: outwardGst,
        totalInvoices: invoices.length,
      },
      inwardSupplies: {
        taxableValue: inwardTaxable,
        inputTaxCredit: inwardGstItc,
        totalBills: bills.length,
      },
      netGstPayable,
      itcCarryForward,
    };
  }
}
