import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { GenericDomainEvent } from '@/core/events';
import { PrismaService } from '@/core/prisma/prisma.service';
import { AccountType } from './dto';
import { AccountingService } from './accounting.service';

@Injectable()
export class AccountingEventListener {
  private readonly logger = new Logger(AccountingEventListener.name);

  constructor(
    private readonly accountingService: AccountingService,
    private readonly prisma: PrismaService,
  ) {}

  private async getOrCreateAccount(
    companyId: string,
    code: string,
    name: string,
    type: AccountType,
  ) {
    let account = await this.prisma.account.findFirst({
      where: { companyId, code, deletedAt: null },
    });

    if (!account) {
      account = await this.prisma.account.create({
        data: {
          companyId,
          code,
          name,
          type,
          currency: 'INR',
        },
      });
    }

    return account;
  }

  /**
   * Auto-post Journal Entry on Sales Invoice creation
   * Dr Accounts Receivable (1030)
   *   Cr Sales Revenue (4010)
   *   Cr GST Output Tax (2020)
   */
  @OnEvent('sales.invoice.created')
  async handleSalesInvoiceCreated(event: GenericDomainEvent) {
    try {
      const { companyId, aggregateId: invoiceId } = event;
      const invoice = await this.prisma.salesInvoice.findUnique({
        where: { id: invoiceId },
      });

      if (!invoice) return;

      const grandTotal = Number(invoice.grandTotal);
      const subtotal = Number(invoice.subtotal);
      const taxTotal = Number(invoice.taxTotal);

      if (grandTotal <= 0) return;

      const arAccount = await this.getOrCreateAccount(
        companyId,
        '1030',
        'Accounts Receivable (Debtors)',
        AccountType.ASSET,
      );
      const salesAccount = await this.getOrCreateAccount(
        companyId,
        '4010',
        'Sales Revenue',
        AccountType.REVENUE,
      );

      const lines = [
        {
          accountId: arAccount.id,
          debit: grandTotal,
          credit: 0,
          description: `Receivable for invoice ${invoice.invoiceNumber}`,
        },
        {
          accountId: salesAccount.id,
          debit: 0,
          credit: subtotal,
          description: `Revenue from invoice ${invoice.invoiceNumber}`,
        },
      ];

      if (taxTotal > 0) {
        const gstAccount = await this.getOrCreateAccount(
          companyId,
          '2020',
          'GST Output Tax Payable',
          AccountType.LIABILITY,
        );
        lines.push({
          accountId: gstAccount.id,
          debit: 0,
          credit: taxTotal,
          description: `Output GST for invoice ${invoice.invoiceNumber}`,
        });
      }

      const entry = await this.accountingService.createJournalEntry(companyId, {
        entryNumber: `JV-INV-${invoice.invoiceNumber}`,
        date:
          invoice.invoiceDate.toISOString().split('T')[0] ??
          new Date().toISOString().split('T')[0]!,
        referenceType: 'SALES_INVOICE',
        referenceId: invoiceId,
        description: `Automated posting for Sales Invoice ${invoice.invoiceNumber}`,
        lines,
      });

      await this.accountingService.postJournalEntry(companyId, entry.id);
      this.logger.log(
        `Auto-posted journal entry ${entry.entryNumber} for Sales Invoice ${invoice.invoiceNumber}`,
      );
    } catch (err) {
      const error = err as Error;
      this.logger.error(
        `Failed to auto-post journal entry for sales invoice: ${error.message}`,
        error.stack,
      );
    }
  }

  /**
   * Auto-post Journal Entry on Payment Receipt
   * Dr Bank Accounts (1020)
   *   Cr Accounts Receivable (1030)
   */
  @OnEvent('payment.received')
  async handlePaymentReceived(event: GenericDomainEvent) {
    try {
      const { companyId, aggregateId: receiptId } = event;
      const receipt = await this.prisma.paymentReceipt.findUnique({
        where: { id: receiptId },
      });

      if (!receipt) return;

      const amount = Number(receipt.amount);
      if (amount <= 0) return;

      const bankAccount = await this.getOrCreateAccount(
        companyId,
        '1020',
        'Bank Accounts',
        AccountType.ASSET,
      );
      const arAccount = await this.getOrCreateAccount(
        companyId,
        '1030',
        'Accounts Receivable (Debtors)',
        AccountType.ASSET,
      );

      const entry = await this.accountingService.createJournalEntry(companyId, {
        entryNumber: `JV-REC-${receipt.receiptNumber}`,
        date:
          receipt.receivedDate.toISOString().split('T')[0] ??
          new Date().toISOString().split('T')[0]!,
        referenceType: 'PAYMENT_RECEIPT',
        referenceId: receiptId,
        description: `Payment received via ${receipt.paymentMethod} (Ref: ${receipt.referenceNumber ?? 'N/A'})`,
        lines: [
          {
            accountId: bankAccount.id,
            debit: amount,
            credit: 0,
            description: `Bank deposit for receipt ${receipt.receiptNumber}`,
          },
          {
            accountId: arAccount.id,
            debit: 0,
            credit: amount,
            description: `Settlement for receipt ${receipt.receiptNumber}`,
          },
        ],
      });

      await this.accountingService.postJournalEntry(companyId, entry.id);
      this.logger.log(
        `Auto-posted journal entry ${entry.entryNumber} for Payment Receipt ${receipt.receiptNumber}`,
      );
    } catch (err) {
      const error = err as Error;
      this.logger.error(
        `Failed to auto-post journal entry for payment receipt: ${error.message}`,
        error.stack,
      );
    }
  }

  /**
   * Auto-post Journal Entry on Vendor Bill Approval
   * Dr Purchases / Inventory (5010)
   * Dr GST Input Tax (2025)
   *   Cr Accounts Payable (2010)
   */
  @OnEvent('purchase.bill.approved')
  async handleVendorBillApproved(event: GenericDomainEvent) {
    try {
      const { companyId, aggregateId: billId } = event;
      const bill = await this.prisma.vendorBill.findUnique({
        where: { id: billId },
      });

      if (!bill) return;

      const grandTotal = Number(bill.grandTotal);
      const subtotal = Number(bill.subtotal);
      const taxTotal = Number(bill.taxTotal);

      if (grandTotal <= 0) return;

      const cogsAccount = await this.getOrCreateAccount(
        companyId,
        '5010',
        'Cost of Goods Sold (COGS)',
        AccountType.EXPENSE,
      );
      const apAccount = await this.getOrCreateAccount(
        companyId,
        '2010',
        'Accounts Payable (Creditors)',
        AccountType.LIABILITY,
      );

      const lines = [
        {
          accountId: cogsAccount.id,
          debit: subtotal,
          credit: 0,
          description: `Purchases/Expense for vendor bill ${bill.billNumber}`,
        },
      ];

      if (taxTotal > 0) {
        const gstInputAccount = await this.getOrCreateAccount(
          companyId,
          '2025',
          'GST Input Tax Credit',
          AccountType.ASSET,
        );
        lines.push({
          accountId: gstInputAccount.id,
          debit: taxTotal,
          credit: 0,
          description: `Input GST Credit for bill ${bill.billNumber}`,
        });
      }

      lines.push({
        accountId: apAccount.id,
        debit: 0,
        credit: grandTotal,
        description: `Payable for vendor bill ${bill.billNumber}`,
      });

      const entry = await this.accountingService.createJournalEntry(companyId, {
        entryNumber: `JV-BILL-${bill.billNumber}`,
        date: bill.billDate.toISOString().split('T')[0] ?? new Date().toISOString().split('T')[0]!,
        referenceType: 'VENDOR_BILL',
        referenceId: billId,
        description: `Automated posting for Vendor Bill ${bill.billNumber}`,
        lines,
      });

      await this.accountingService.postJournalEntry(companyId, entry.id);
      this.logger.log(
        `Auto-posted journal entry ${entry.entryNumber} for Vendor Bill ${bill.billNumber}`,
      );
    } catch (err) {
      const error = err as Error;
      this.logger.error(
        `Failed to auto-post journal entry for vendor bill: ${error.message}`,
        error.stack,
      );
    }
  }

  /**
   * Auto-post Journal Entry on Payroll Run Approval
   * Dr Salaries & Wages (5020)
   *   Cr Bank Accounts (1020)
   *   Cr PF & ESI Payable (2030)
   */
  @OnEvent('payroll.run.approved')
  async handlePayrollRunApproved(event: GenericDomainEvent) {
    try {
      const { companyId, aggregateId: runId } = event;
      const run = await this.prisma.payrollRun.findUnique({
        where: { id: runId },
        include: { payslips: true },
      });

      if (!run) return;

      const totalGross = Number(run.totalGross);
      const totalNet = Number(run.totalNet);
      const totalDeductions = Number(run.totalDeductions);

      if (totalGross <= 0) return;

      const salaryExpenseAccount = await this.getOrCreateAccount(
        companyId,
        '5020',
        'Salaries & Wages Expense',
        AccountType.EXPENSE,
      );
      const bankAccount = await this.getOrCreateAccount(
        companyId,
        '1020',
        'Bank Accounts',
        AccountType.ASSET,
      );

      const lines = [
        {
          accountId: salaryExpenseAccount.id,
          debit: totalGross,
          credit: 0,
          description: `Gross payroll expense for ${run.month}/${run.year}`,
        },
        {
          accountId: bankAccount.id,
          debit: 0,
          credit: totalNet,
          description: `Net salary payout for ${run.month}/${run.year}`,
        },
      ];

      if (totalDeductions > 0) {
        const pfEsiAccount = await this.getOrCreateAccount(
          companyId,
          '2030',
          'PF & ESI Payable',
          AccountType.LIABILITY,
        );
        lines.push({
          accountId: pfEsiAccount.id,
          debit: 0,
          credit: totalDeductions,
          description: `Statutory deductions (PF, ESI, PT) for ${run.month}/${run.year}`,
        });
      }

      const entry = await this.accountingService.createJournalEntry(companyId, {
        entryNumber: `JV-PAY-${run.year}-${run.month}`,
        date: new Date().toISOString().split('T')[0]!,
        referenceType: 'PAYROLL',
        referenceId: runId,
        description: `Automated payroll journal entry for ${run.month}/${run.year}`,
        lines,
      });

      await this.accountingService.postJournalEntry(companyId, entry.id);
      this.logger.log(
        `Auto-posted journal entry ${entry.entryNumber} for Payroll Run ${run.month}/${run.year}`,
      );
    } catch (err) {
      const error = err as Error;
      this.logger.error(
        `Failed to auto-post journal entry for payroll run: ${error.message}`,
        error.stack,
      );
    }
  }
}
