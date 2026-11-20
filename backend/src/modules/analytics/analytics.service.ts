import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/core/prisma/prisma.service';
import { startOfMonth, endOfMonth, subMonths, startOfDay, endOfDay } from 'date-fns';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Executive / C-Suite Overview Metrics
   */
  async getExecutiveOverview(companyId: string) {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    const [
      salesInvoicesMonth,
      overdueInvoices,
      activeEmployees,
      cashAccounts,
      stockItems,
      openDeals,
    ] = await Promise.all([
      // Sales this month
      this.prisma.salesInvoice.findMany({
        where: {
          companyId,
          deletedAt: null,
          status: { notIn: ['CANCELLED', 'DRAFT'] },
          invoiceDate: { gte: monthStart, lte: monthEnd },
        },
        select: { grandTotal: true },
      }),
      // Outstanding receivables
      this.prisma.salesInvoice.findMany({
        where: {
          companyId,
          deletedAt: null,
          status: { in: ['ISSUED', 'PARTIALLY_PAID'] },
        },
        select: { balanceAmount: true },
      }),
      // Active headcount
      this.prisma.employee.count({
        where: { companyId, status: 'ACTIVE', deletedAt: null },
      }),
      // Cash & Bank balances
      this.prisma.account.findMany({
        where: {
          companyId,
          deletedAt: null,
          code: { in: ['1010', '1020'] },
        },
        select: { balance: true },
      }),
      // Total inventory valuation
      this.prisma.stockItem.findMany({
        where: { warehouse: { companyId } },
        include: { product: { select: { costPrice: true } } },
      }),
      // Open CRM pipeline
      this.prisma.deal.findMany({
        where: {
          companyId,
          deletedAt: null,
          stage: { notIn: ['CLOSED_WON', 'CLOSED_LOST'] },
        },
        select: { amount: true },
      }),
    ]);

    const revenueMtd = salesInvoicesMonth.reduce((acc: number, i) => acc + Number(i.grandTotal), 0);
    const receivablesOutstanding = overdueInvoices.reduce(
      (acc: number, i) => acc + Number(i.balanceAmount),
      0,
    );
    const cashInBank = cashAccounts.reduce((acc: number, a) => acc + Number(a.balance), 0);
    const inventoryValuation = stockItems.reduce(
      (acc: number, s) => acc + Number(s.quantity) * Number(s.product.costPrice || 0),
      0,
    );
    const pipelineValue = openDeals.reduce((acc: number, d) => acc + Number(d.amount || 0), 0);

    return {
      revenueMtd,
      invoicesMtdCount: salesInvoicesMonth.length,
      receivablesOutstanding,
      cashInBank,
      activeHeadcount: activeEmployees,
      inventoryValuation,
      pipelineValue,
      openDealsCount: openDeals.length,
      currency: 'INR',
    };
  }

  /**
   * Sales & Revenue Analytics (Trend, Top Customers, Conversion)
   */
  async getSalesAnalytics(companyId: string) {
    const now = new Date();
    const months: Array<{ name: string; start: Date; end: Date }> = [];

    for (let i = 5; i >= 0; i--) {
      const d = subMonths(now, i);
      months.push({
        name: d.toLocaleString('default', { month: 'short' }),
        start: startOfMonth(d),
        end: endOfMonth(d),
      });
    }

    // Trend over last 6 months
    const monthlyTrend = await Promise.all(
      months.map(async (m) => {
        const invoices = await this.prisma.salesInvoice.findMany({
          where: {
            companyId,
            deletedAt: null,
            status: { notIn: ['CANCELLED', 'DRAFT'] },
            invoiceDate: { gte: m.start, lte: m.end },
          },
          select: { grandTotal: true },
        });
        const total = invoices.reduce((acc: number, inv) => acc + Number(inv.grandTotal), 0);
        return { month: m.name, revenue: total, invoiceCount: invoices.length };
      }),
    );

    // Top 5 customers all time
    const allInvoices = await this.prisma.salesInvoice.findMany({
      where: {
        companyId,
        deletedAt: null,
        status: { notIn: ['CANCELLED', 'DRAFT'] },
      },
      include: { party: { select: { id: true, name: true } } },
    });

    const customerMap = new Map<
      string,
      { id: string; name: string; revenue: number; orders: number }
    >();
    for (const inv of allInvoices) {
      const id = inv.party?.id || 'unknown';
      const name = inv.party?.name || 'Unknown';
      const curr = customerMap.get(id) || { id, name, revenue: 0, orders: 0 };
      curr.revenue += Number(inv.grandTotal);
      curr.orders += 1;
      customerMap.set(id, curr);
    }

    const topCustomers = Array.from(customerMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    // Quotation conversion rate
    const [totalQuotes, acceptedQuotes] = await Promise.all([
      this.prisma.quotation.count({ where: { companyId, deletedAt: null } }),
      this.prisma.quotation.count({ where: { companyId, deletedAt: null, status: 'ACCEPTED' } }),
    ]);

    const quoteConversionRate = totalQuotes > 0 ? (acceptedQuotes / totalQuotes) * 100 : 0;

    return {
      monthlyTrend,
      topCustomers,
      quotationMetrics: {
        totalQuotations: totalQuotes,
        acceptedQuotations: acceptedQuotes,
        conversionRatePercentage: Math.round(quoteConversionRate * 10) / 10,
      },
    };
  }

  /**
   * HRMS Workforce Analytics
   */
  async getHrmsAnalytics(companyId: string) {
    const today = new Date();
    const start = startOfDay(today);
    const end = endOfDay(today);

    const [totalEmployees, punches, leavesToday, employeesByDept] = await Promise.all([
      this.prisma.employee.count({
        where: { companyId, status: 'ACTIVE', deletedAt: null },
      }),
      this.prisma.attendanceRecord.findMany({
        where: { companyId, date: { gte: start, lte: end } },
      }),
      this.prisma.leaveRequest.count({
        where: {
          companyId,
          status: 'APPROVED',
          startDate: { lte: today },
          endDate: { gte: today },
        },
      }),
      this.prisma.department.findMany({
        where: { companyId, deletedAt: null },
        include: { _count: { select: { employees: true } } },
      }),
    ]);

    const presentCount = punches.filter(
      (p) => p.status === 'PRESENT' || p.status === 'HALF_DAY',
    ).length;
    const attendancePercentage =
      totalEmployees > 0 ? Math.round((presentCount / totalEmployees) * 1000) / 10 : 0;

    const departmentHeadcount = employeesByDept.map((d) => ({
      department: d.name,
      employeeCount: d._count.employees,
    }));

    return {
      totalEmployees,
      presentToday: presentCount,
      absentToday: Math.max(0, totalEmployees - presentCount),
      attendancePercentage,
      onLeaveToday: leavesToday,
      departmentHeadcount,
    };
  }

  /**
   * Inventory & Supply Chain Analytics
   */
  async getInventoryAnalytics(companyId: string) {
    const products = await this.prisma.product.findMany({
      where: { companyId, isActive: true, deletedAt: null },
      include: {
        category: { select: { name: true } },
        stockItems: true,
        uom: { select: { name: true } },
      },
    });

    let totalValuation = 0;
    let lowStockCount = 0;
    const categoryValuationMap = new Map<string, number>();

    for (const prod of products) {
      const stock = prod.stockItems.reduce((acc: number, si) => acc + Number(si.quantity), 0);
      const val = stock * Number(prod.costPrice || 0);
      totalValuation += val;

      if (stock <= Number(prod.reorderLevel || 0)) {
        lowStockCount++;
      }

      const cat = prod.category?.name || 'Uncategorized';
      categoryValuationMap.set(cat, (categoryValuationMap.get(cat) || 0) + val);
    }

    const valuationByCategory = Array.from(categoryValuationMap.entries()).map(
      ([category, value]) => ({
        category,
        valuation: value,
      }),
    );

    return {
      totalProducts: products.length,
      totalInventoryValuation: totalValuation,
      lowStockAlertsCount: lowStockCount,
      valuationByCategory,
    };
  }

  /**
   * Financial Summary Analytics
   */
  async getFinancialAnalytics(companyId: string) {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    const [revenueLines, expenseLines] = await Promise.all([
      this.prisma.journalLine.findMany({
        where: {
          account: { companyId, type: 'REVENUE', deletedAt: null },
          journalEntry: {
            companyId,
            status: 'POSTED',
            date: { gte: monthStart, lte: monthEnd },
          },
        },
      }),
      this.prisma.journalLine.findMany({
        where: {
          account: { companyId, type: 'EXPENSE', deletedAt: null },
          journalEntry: {
            companyId,
            status: 'POSTED',
            date: { gte: monthStart, lte: monthEnd },
          },
        },
      }),
    ]);

    const totalRevenue = revenueLines.reduce(
      (acc: number, l) => acc + (Number(l.credit) - Number(l.debit)),
      0,
    );
    const totalExpense = expenseLines.reduce(
      (acc: number, l) => acc + (Number(l.debit) - Number(l.credit)),
      0,
    );
    const netProfit = totalRevenue - totalExpense;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

    return {
      period: 'this_month',
      totalRevenue,
      totalExpense,
      netProfit,
      profitMarginPercentage: Math.round(profitMargin * 10) / 10,
    };
  }
}
