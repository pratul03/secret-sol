import { PrismaService } from '@/core/prisma/prisma.service';
import { FEATURE } from '../common/constants/feature.constants';
import { IntentDefinition } from './ask.types';
import { DateRangeSlot, SlotParser } from './slot-parser';

export function createStarterIntents(prisma: PrismaService): IntentDefinition[] {
  return [
    // 1. Sales: Total Sales
    {
      id: 'sales.total_sales',
      module: FEATURE.SALES.code,
      title: 'Total Sales Revenue',
      utterances: [
        'total sales',
        'sales this month',
        'how much did we sell',
        'revenue',
        'turnover',
        'sales revenue',
        'sales report',
      ],
      slots: [{ name: 'period', type: 'dateRange', default: 'this_month' }],
      permission: 'sales.invoices.read',
      handler: async (context, slots) => {
        const { fromDate, toDate, label } =
          (slots.period as DateRangeSlot) || SlotParser.parseDateRange('');
        const invoices = await prisma.salesInvoice.findMany({
          where: {
            companyId: context.companyId,
            deletedAt: null,
            status: { notIn: ['CANCELLED', 'DRAFT'] },
            invoiceDate: { gte: fromDate, lte: toDate },
          },
          select: { grandTotal: true },
        });

        const count = invoices.length;
        const total = invoices.reduce((acc: number, inv) => acc + Number(inv.grandTotal), 0);
        const formatted = new Intl.NumberFormat('en-IN', {
          style: 'currency',
          currency: 'INR',
          maximumFractionDigits: 0,
        }).format(total);

        return {
          answer: `Total sales for ${label}: **${formatted}** across **${count}** invoice(s).`,
          data: { total, count, period: label },
          actions: [{ label: 'View Invoices', href: '/sales/invoices' }],
          suggestions: ['Show top customers', 'Show overdue invoices'],
        };
      },
    },

    // 2. Sales: Top Customers
    {
      id: 'sales.top_customers',
      module: FEATURE.SALES.code,
      title: 'Top Customers by Revenue',
      utterances: [
        'top customers',
        'best customers',
        'top buyers',
        'biggest clients',
        'who buys the most',
      ],
      permission: 'sales.invoices.read',
      handler: async (context, slots) => {
        const limit = (slots.limit as number) || 5;
        const invoices = await prisma.salesInvoice.findMany({
          where: {
            companyId: context.companyId,
            deletedAt: null,
            status: { notIn: ['CANCELLED', 'DRAFT'] },
          },
          include: { party: { select: { name: true } } },
        });

        const customerMap = new Map<string, number>();
        for (const inv of invoices) {
          const name = inv.party?.name || 'Unknown';
          customerMap.set(name, (customerMap.get(name) || 0) + Number(inv.grandTotal));
        }

        const sorted = Array.from(customerMap.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, limit);

        if (sorted.length === 0) {
          return {
            answer: 'No sales records found to determine top customers.',
            suggestions: ['Total sales this month', 'Show open deals'],
          };
        }

        const listText = sorted
          .map(
            ([name, amt], idx) =>
              `${idx + 1}. **${name}**: ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amt)}`,
          )
          .join('\n');

        return {
          answer: `Here are your top ${sorted.length} customers by revenue:\n\n${listText}`,
          data: sorted.map(([name, amount]) => ({ customer: name, revenue: amount })),
          actions: [{ label: 'View Customers', href: '/erp/parties?type=CUSTOMER' }],
          suggestions: ['Total sales this month', 'Show overdue invoices'],
        };
      },
    },

    // 3. Sales: Overdue Invoices
    {
      id: 'sales.overdue_invoices',
      module: FEATURE.SALES.code,
      title: 'Overdue Invoices',
      utterances: [
        'overdue invoices',
        'unpaid invoices',
        'pending invoices',
        'who owes us money',
        'outstanding invoices',
      ],
      permission: 'sales.invoices.read',
      handler: async (context) => {
        const now = new Date();
        const overdue = await prisma.salesInvoice.findMany({
          where: {
            companyId: context.companyId,
            deletedAt: null,
            status: { in: ['ISSUED', 'PARTIALLY_PAID'] },
            dueDate: { lt: now },
          },
          include: { party: { select: { name: true } } },
          orderBy: { dueDate: 'asc' },
          take: 10,
        });

        const totalOverdue = overdue.reduce(
          (sum: number, inv) => sum + Number(inv.balanceAmount),
          0,
        );
        const formatted = new Intl.NumberFormat('en-IN', {
          style: 'currency',
          currency: 'INR',
          maximumFractionDigits: 0,
        }).format(totalOverdue);

        if (overdue.length === 0) {
          return {
            answer: 'Great news! There are currently no overdue invoices.',
            suggestions: ['Total sales this month', 'Cash position'],
          };
        }

        const list = overdue
          .map(
            (inv) =>
              `• **${inv.invoiceNumber}** (${inv.party?.name}): ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(inv.balanceAmount))} (due ${inv.dueDate ? inv.dueDate.toISOString().slice(0, 10) : 'N/A'})`,
          )
          .join('\n');

        return {
          answer: `You have **${overdue.length}** overdue invoice(s) totaling **${formatted}**:\n\n${list}`,
          data: overdue,
          actions: [{ label: 'Manage Invoices', href: '/sales/invoices?status=OVERDUE' }],
          suggestions: ['Cash position', 'Total sales this month'],
        };
      },
    },

    // 4. HRMS: Attendance Today
    {
      id: 'hrms.attendance_today',
      module: FEATURE.HR_ATTENDANCE.code,
      title: 'Attendance Status Today',
      utterances: [
        'attendance today',
        'who is present',
        'attendance status',
        'how many employees are present',
        'who came to work today',
      ],
      permission: 'hr.attendance.read',
      handler: async (context) => {
        const today = new Date();
        const start = new Date(today.setHours(0, 0, 0, 0));
        const end = new Date(today.setHours(23, 59, 59, 999));

        const [totalEmployees, punches] = await Promise.all([
          prisma.employee.count({
            where: { companyId: context.companyId, status: 'ACTIVE', deletedAt: null },
          }),
          prisma.attendanceRecord.findMany({
            where: {
              companyId: context.companyId,
              date: { gte: start, lte: end },
            },
          }),
        ]);

        const presentCount = punches.filter(
          (p) => p.status === 'PRESENT' || p.status === 'HALF_DAY',
        ).length;
        const absentCount = Math.max(0, totalEmployees - presentCount);

        return {
          answer: `Today's Attendance:\n• Active Employees: **${totalEmployees}**\n• Present: **${presentCount}**\n• Absent/Not Punched: **${absentCount}**`,
          data: { totalEmployees, presentCount, absentCount },
          actions: [{ label: 'View Attendance Sheet', href: '/hrms/attendance' }],
          suggestions: ['Who is on leave today?', 'My leave balance'],
        };
      },
    },

    // 5. HRMS: Leave Today
    {
      id: 'hrms.leave_today',
      module: FEATURE.HR_LEAVE.code,
      title: 'Employees on Leave Today',
      utterances: [
        'who is on leave today',
        'leave today',
        'who is off today',
        'employees on leave',
        'leave list',
      ],
      permission: 'hr.leave.read',
      handler: async (context) => {
        const today = new Date();
        const leaves = await prisma.leaveRequest.findMany({
          where: {
            companyId: context.companyId,
            status: 'APPROVED',
            startDate: { lte: today },
            endDate: { gte: today },
          },
          include: {
            employee: { select: { firstName: true, lastName: true } },
            leaveType: { select: { name: true } },
          },
        });

        if (leaves.length === 0) {
          return {
            answer: 'No employees are on approved leave today.',
            suggestions: ['Attendance today', 'My leave balance'],
          };
        }

        const names = leaves
          .map((l) => `• **${l.employee.firstName} ${l.employee.lastName}** (${l.leaveType.name})`)
          .join('\n');

        return {
          answer: `**${leaves.length}** employee(s) on approved leave today:\n\n${names}`,
          data: leaves,
          actions: [{ label: 'View Leave Calendar', href: '/hrms/leave' }],
          suggestions: ['Attendance today', 'My leave balance'],
        };
      },
    },

    // 6. HRMS: My Leave Balance
    {
      id: 'hrms.my_leave_balance',
      module: FEATURE.HR_LEAVE.code,
      title: 'My Leave Balance',
      utterances: [
        'my leave balance',
        'how many leaves do i have',
        'leave balance',
        'check my leaves',
        'vacation days left',
      ],
      permission: 'hr.leave.read',
      handler: async (context) => {
        const employee = await prisma.employee.findFirst({
          where: { companyId: context.companyId, userId: context.userId },
          include: {
            leaveBalances: {
              include: { leaveType: true },
            },
          },
        });

        if (!employee) {
          return {
            answer: 'You are not linked to an active employee profile in this company.',
            suggestions: ['Attendance today', 'Who is on leave today?'],
          };
        }

        const balances = employee.leaveBalances;
        if (balances.length === 0) {
          return {
            answer: 'No leave balances configured for your profile yet.',
            suggestions: ['Attendance today'],
          };
        }

        const list = balances
          .map(
            (b) =>
              `• **${b.leaveType.name}**: ${Number(b.balanceDays)} remaining (Allocated: ${Number(b.allocatedDays)}, Used: ${Number(b.usedDays)})`,
          )
          .join('\n');

        return {
          answer: `Here is your current leave balance for ${employee.firstName} ${employee.lastName}:\n\n${list}`,
          data: balances,
          actions: [{ label: 'Apply for Leave', href: '/hrms/leave/apply' }],
          suggestions: ['Who is on leave today?', 'Attendance today'],
        };
      },
    },

    // 7. CRM: Open Deals
    {
      id: 'crm.open_deals',
      module: FEATURE.CRM_DEALS.code,
      title: 'Open Deals Pipeline',
      utterances: [
        'open deals',
        'crm pipeline',
        'active deals',
        'deals pipeline',
        'sales pipeline',
        'deals by stage',
      ],
      permission: 'crm.deals.read',
      handler: async (context) => {
        const deals = await prisma.deal.findMany({
          where: {
            companyId: context.companyId,
            deletedAt: null,
            stage: { notIn: ['CLOSED_WON', 'CLOSED_LOST'] },
          },
        });

        const stageMap = new Map<string, { count: number; value: number }>();
        let totalPipeline = 0;

        for (const deal of deals) {
          const val = Number(deal.amount || 0);
          totalPipeline += val;
          const curr = stageMap.get(deal.stage) || { count: 0, value: 0 };
          stageMap.set(deal.stage, { count: curr.count + 1, value: curr.value + val });
        }

        const formattedTotal = new Intl.NumberFormat('en-IN', {
          style: 'currency',
          currency: 'INR',
          maximumFractionDigits: 0,
        }).format(totalPipeline);

        const summary = Array.from(stageMap.entries())
          .map(
            ([stage, data]) =>
              `• **${stage}**: ${data.count} deal(s) (${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(data.value)})`,
          )
          .join('\n');

        return {
          answer: `You have **${deals.length}** open deal(s) with total pipeline value of **${formattedTotal}**:\n\n${summary}`,
          data: {
            totalDeals: deals.length,
            totalValue: totalPipeline,
            stages: Object.fromEntries(stageMap),
          },
          actions: [{ label: 'View Deals Pipeline', href: '/crm/deals' }],
          suggestions: ['Total sales this month', 'Top customers'],
        };
      },
    },

    // 8. Inventory: Low Stock Items
    {
      id: 'inventory.low_stock',
      module: FEATURE.INVENTORY.code,
      title: 'Low Stock Products',
      utterances: [
        'low stock',
        'low stock items',
        'products out of stock',
        'items to reorder',
        'stock alerts',
        'reorder items',
      ],
      permission: 'inventory.stock.read',
      handler: async (context) => {
        const products = await prisma.product.findMany({
          where: {
            companyId: context.companyId,
            isActive: true,
            deletedAt: null,
          },
          include: {
            stockItems: true,
            uom: true,
          },
        });

        const lowStock = products
          .map((prod) => {
            const currentStock = prod.stockItems.reduce(
              (acc: number, si) => acc + Number(si.quantity),
              0,
            );
            const reorderLevel = Number(prod.reorderLevel || 0);
            return {
              id: prod.id,
              name: prod.name,
              sku: prod.sku,
              uom: prod.uom?.name || 'units',
              currentStock,
              reorderLevel,
              isLow: currentStock <= reorderLevel,
            };
          })
          .filter((p) => p.isLow)
          .slice(0, 10);

        if (lowStock.length === 0) {
          return {
            answer: 'All inventory products are currently above their reorder threshold!',
            suggestions: ['Total sales this month', 'Cash position'],
          };
        }

        const itemsList = lowStock
          .map(
            (p) =>
              `• **${p.name}** (${p.sku}): **${p.currentStock} ${p.uom}** (Reorder level: ${p.reorderLevel})`,
          )
          .join('\n');

        return {
          answer: `Found **${lowStock.length}** product(s) at or below reorder level:\n\n${itemsList}`,
          data: lowStock,
          actions: [{ label: 'View Inventory', href: '/inventory/stock' }],
          suggestions: ['Total sales this month', 'Cash position'],
        };
      },
    },

    // 9. Accounting: Cash Position
    {
      id: 'accounting.cash_position',
      module: FEATURE.ACCOUNTING.code,
      title: 'Cash and Bank Balances',
      utterances: [
        'cash position',
        'bank balance',
        'cash balance',
        'how much money do we have',
        'liquidity',
        'cash in hand',
      ],
      permission: 'accounting.gl.read',
      handler: async (context) => {
        const accounts = await prisma.account.findMany({
          where: {
            companyId: context.companyId,
            deletedAt: null,
            code: { in: ['1010', '1020'] },
          },
        });

        if (accounts.length === 0) {
          return {
            answer: 'No cash or bank ledger accounts found in the Chart of Accounts.',
            suggestions: ['Total sales this month', 'Open deals'],
          };
        }

        const totalCash = accounts.reduce((acc: number, a) => acc + Number(a.balance), 0);
        const formattedTotal = new Intl.NumberFormat('en-IN', {
          style: 'currency',
          currency: 'INR',
          maximumFractionDigits: 0,
        }).format(totalCash);

        const breakdown = accounts
          .map(
            (a) =>
              `• **${a.name}** (${a.code}): ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(a.balance))}`,
          )
          .join('\n');

        return {
          answer: `Total Cash & Bank Position: **${formattedTotal}**\n\n${breakdown}`,
          data: accounts.map((a) => ({ name: a.name, code: a.code, balance: Number(a.balance) })),
          actions: [{ label: 'View General Ledger', href: '/accounting/ledger' }],
          suggestions: ['Total sales this month', 'Show overdue invoices'],
        };
      },
    },

    // 10. Accounting: Expenses Period
    {
      id: 'accounting.expenses_period',
      module: FEATURE.ACCOUNTING.code,
      title: 'Expenses for Period',
      utterances: [
        'expenses this month',
        'total expenses',
        'how much did we spend',
        'expenditure',
        'expenses report',
      ],
      slots: [{ name: 'period', type: 'dateRange', default: 'this_month' }],
      permission: 'accounting.gl.read',
      handler: async (context, slots) => {
        const { fromDate, toDate, label } =
          (slots.period as DateRangeSlot) || SlotParser.parseDateRange('');
        const lines = await prisma.journalLine.findMany({
          where: {
            account: {
              companyId: context.companyId,
              type: 'EXPENSE',
              deletedAt: null,
            },
            journalEntry: {
              companyId: context.companyId,
              status: 'POSTED',
              date: { gte: fromDate, lte: toDate },
            },
          },
          include: { account: { select: { name: true } } },
        });

        const totalExp = lines.reduce(
          (acc: number, l) => acc + (Number(l.debit) - Number(l.credit)),
          0,
        );
        const formatted = new Intl.NumberFormat('en-IN', {
          style: 'currency',
          currency: 'INR',
          maximumFractionDigits: 0,
        }).format(totalExp);

        return {
          answer: `Total business expenses for ${label}: **${formatted}** across **${lines.length}** transaction line(s).`,
          data: { total: totalExp, period: label, count: lines.length },
          actions: [{ label: 'View Profit & Loss', href: '/accounting/reports/pnl' }],
          suggestions: ['Cash position', 'Total sales this month'],
        };
      },
    },
  ];
}
