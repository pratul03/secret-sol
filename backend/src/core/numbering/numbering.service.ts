import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/core/prisma/prisma.service';

export interface NumberingOptions {
  prefix?: string;
  fiscalYear?: string;
  padding?: number;
  delimiter?: string;
}

export const DEFAULT_ENTITY_PREFIXES: Record<string, string> = {
  INVOICE: 'INV',
  SALES_ORDER: 'SO',
  QUOTATION: 'QT',
  DELIVERY_NOTE: 'DN',
  CREDIT_NOTE: 'CN',
  PURCHASE_ORDER: 'PO',
  GOODS_RECEIPT: 'GRN',
  VENDOR_BILL: 'BILL',
  DEBIT_NOTE: 'DN-PUR',
  PAYMENT_RECEIPT: 'REC',
  EXPENSE_CLAIM: 'CLM',
  EMPLOYEE: 'EMP',
  JOURNAL_ENTRY: 'JV',
  LEAD: 'LEAD',
  DEAL: 'DEAL',
};

@Injectable()
export class NumberingService {
  private readonly logger = new Logger(NumberingService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Calculate Indian Fiscal Year (e.g., April 2026 - March 2027 => "2026-27")
   */
  getFiscalYearString(date = new Date()): string {
    const month = date.getMonth() + 1; // 1 - 12
    const fullYear = date.getFullYear();

    if (month >= 4) {
      const nextYear = String(fullYear + 1).slice(-2);
      return `${fullYear}-${nextYear}`;
    } else {
      const prevYear = fullYear - 1;
      const currentYearShort = String(fullYear).slice(-2);
      return `${prevYear}-${currentYearShort}`;
    }
  }

  /**
   * Atomically generate the next sequential gapless document number for a company
   */
  async getNextNumber(
    companyId: string,
    entityType: string,
    options: NumberingOptions = {},
  ): Promise<string> {
    const prefix = options.prefix ?? DEFAULT_ENTITY_PREFIXES[entityType] ?? entityType;
    const fiscalYear =
      options.fiscalYear !== undefined ? options.fiscalYear : this.getFiscalYearString();
    const padding = options.padding ?? 4;
    const delimiter = options.delimiter ?? '-';

    return this.prisma.$transaction(async (tx) => {
      // Find or create sequence
      const existing = await tx.documentSequence.findFirst({
        where: {
          companyId,
          entityType,
          prefix,
          fiscalYear,
        },
      });

      let nextVal = 1;

      if (!existing) {
        await tx.documentSequence.create({
          data: {
            companyId,
            entityType,
            prefix,
            fiscalYear,
            currentNumber: 1,
            padding,
          },
        });
      } else {
        nextVal = existing.currentNumber + 1;
        await tx.documentSequence.update({
          where: { id: existing.id },
          data: { currentNumber: nextVal },
        });
      }

      const formattedSeq = String(nextVal).padStart(padding, '0');
      const parts = [prefix];
      if (fiscalYear) parts.push(fiscalYear);
      parts.push(formattedSeq);

      const generatedNumber = parts.join(delimiter);
      this.logger.debug(
        `Generated ${entityType} number for company ${companyId}: ${generatedNumber}`,
      );
      return generatedNumber;
    });
  }
}
