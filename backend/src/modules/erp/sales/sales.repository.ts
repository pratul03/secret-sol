import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import {
  CreateCreditNoteDto,
  CreateDeliveryNoteDto,
  CreatePaymentReceiptDto,
  CreateQuotationDto,
  CreateSalesInvoiceDto,
  CreateSalesOrderDto,
  QueryCreditNoteDto,
  QueryDeliveryNoteDto,
  QueryPaymentReceiptDto,
  QueryQuotationDto,
  QuerySalesInvoiceDto,
  QuerySalesOrderDto,
} from './dto';

@Injectable()
export class SalesRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  // --- Calculations Helper ---
  private calculateOrderItems(
    items: {
      productId: string;
      description?: string;
      quantity: number;
      unitPrice: number;
      discount?: number;
      taxRate?: number;
    }[],
  ) {
    let subtotal = 0;
    let taxTotal = 0;
    let discountTotal = 0;

    const computedItems = items.map((item) => {
      const qty = item.quantity;
      const price = item.unitPrice;
      const disc = item.discount ?? 0;
      const rate = item.taxRate ?? 0;

      const lineNet = qty * price - disc;
      const taxAmt = lineNet * rate;
      const lineTotal = lineNet + taxAmt;

      subtotal += qty * price;
      discountTotal += disc;
      taxTotal += taxAmt;

      return {
        productId: item.productId,
        description: item.description,
        quantity: new Prisma.Decimal(qty),
        unitPrice: new Prisma.Decimal(price),
        discount: new Prisma.Decimal(disc),
        taxRate: new Prisma.Decimal(rate),
        taxAmount: new Prisma.Decimal(taxAmt),
        lineTotal: new Prisma.Decimal(lineTotal),
      };
    });

    const grandTotal = subtotal - discountTotal + taxTotal;

    return {
      computedItems,
      subtotal: new Prisma.Decimal(subtotal),
      taxTotal: new Prisma.Decimal(taxTotal),
      discountTotal: new Prisma.Decimal(discountTotal),
      grandTotal: new Prisma.Decimal(grandTotal),
    };
  }

  // --- Sales Orders ---
  async createSalesOrder(companyId: string, dto: CreateSalesOrderDto, createdBy?: string) {
    const { computedItems, subtotal, taxTotal, discountTotal, grandTotal } =
      this.calculateOrderItems(dto.items);

    return this.prisma.salesOrder.create({
      data: {
        companyId,
        orderNumber: dto.orderNumber,
        partyId: dto.partyId,
        quotationId: dto.quotationId,
        orderDate: new Date(dto.orderDate),
        expectedDelivery: dto.expectedDelivery ? new Date(dto.expectedDelivery) : null,
        status: 'DRAFT',
        currency: dto.currency ?? 'INR',
        subtotal,
        taxTotal,
        discountTotal,
        grandTotal,
        billingAddress: (dto.billingAddress as Prisma.InputJsonValue) ?? undefined,
        shippingAddress: (dto.shippingAddress as Prisma.InputJsonValue) ?? undefined,
        notes: dto.notes,
        customFields: (dto.customFields as Prisma.InputJsonValue) ?? {},
        createdBy,
        items: {
          create: computedItems.map((item) => ({
            companyId,
            productId: item.productId,
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            discount: item.discount,
            taxRate: item.taxRate,
            taxAmount: item.taxAmount,
            lineTotal: item.lineTotal,
          })),
        },
      },
      include: {
        party: true,
        items: { include: { product: true } },
      },
    });
  }

  async findSalesOrderById(companyId: string, id: string) {
    return this.prisma.salesOrder.findFirst({
      where: { id, companyId, deletedAt: null },
      include: {
        party: true,
        items: { include: { product: true } },
        invoices: true,
      },
    });
  }

  async findSalesOrderByNumber(companyId: string, orderNumber: string) {
    return this.prisma.salesOrder.findFirst({
      where: { orderNumber, companyId, deletedAt: null },
    });
  }

  async listSalesOrders(companyId: string, query: QuerySalesOrderDto) {
    const where: Prisma.SalesOrderWhereInput = {
      companyId,
      deletedAt: null,
    };

    if (query.partyId) where.partyId = query.partyId;
    if (query.status) where.status = query.status;
    if (query.fromDate || query.toDate) {
      where.orderDate = {
        ...(query.fromDate && { gte: new Date(query.fromDate) }),
        ...(query.toDate && { lte: new Date(query.toDate) }),
      };
    }

    if (query.search) {
      where.OR = [
        { orderNumber: { contains: query.search, mode: 'insensitive' } },
        { party: { name: { contains: query.search, mode: 'insensitive' } } },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.salesOrder.count({ where }),
      this.prisma.salesOrder.findMany({
        where,
        skip: query.skip,
        take: query.take,
        orderBy: { [query.sortBy]: query.sortOrder },
        include: {
          party: { select: { id: true, name: true, code: true } },
          items: true,
        },
      }),
    ]);

    return { total, data };
  }

  async updateSalesOrderStatus(companyId: string, id: string, status: string, updatedBy?: string) {
    return this.prisma.salesOrder.update({
      where: { id, companyId },
      data: { status, updatedBy, version: { increment: 1 } },
      include: { party: true, items: true },
    });
  }

  // --- Sales Invoices ---
  async createSalesInvoice(companyId: string, dto: CreateSalesInvoiceDto, createdBy?: string) {
    const { computedItems, subtotal, taxTotal, discountTotal, grandTotal } =
      this.calculateOrderItems(dto.items);

    return this.prisma.salesInvoice.create({
      data: {
        companyId,
        invoiceNumber: dto.invoiceNumber,
        orderId: dto.orderId,
        partyId: dto.partyId,
        invoiceDate: new Date(dto.invoiceDate),
        dueDate: new Date(dto.dueDate),
        status: 'DRAFT',
        currency: dto.currency ?? 'INR',
        subtotal,
        taxTotal,
        discountTotal,
        grandTotal,
        paidAmount: new Prisma.Decimal(0),
        balanceAmount: grandTotal,
        irn: dto.irn,
        ackNo: dto.ackNo,
        ackDate: dto.ackDate ? new Date(dto.ackDate) : null,
        billingAddress: (dto.billingAddress as Prisma.InputJsonValue) ?? undefined,
        shippingAddress: (dto.shippingAddress as Prisma.InputJsonValue) ?? undefined,
        notes: dto.notes,
        customFields: (dto.customFields as Prisma.InputJsonValue) ?? {},
        createdBy,
        items: {
          create: computedItems.map((item) => ({
            companyId,
            productId: item.productId,
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            discount: item.discount,
            taxRate: item.taxRate,
            taxAmount: item.taxAmount,
            lineTotal: item.lineTotal,
          })),
        },
      },
      include: {
        party: true,
        items: { include: { product: true } },
      },
    });
  }

  async findSalesInvoiceById(companyId: string, id: string) {
    return this.prisma.salesInvoice.findFirst({
      where: { id, companyId, deletedAt: null },
      include: {
        party: true,
        order: true,
        items: { include: { product: true } },
        payments: true,
      },
    });
  }

  async findSalesInvoiceByNumber(companyId: string, invoiceNumber: string) {
    return this.prisma.salesInvoice.findFirst({
      where: { invoiceNumber, companyId, deletedAt: null },
    });
  }

  async listSalesInvoices(companyId: string, query: QuerySalesInvoiceDto) {
    const where: Prisma.SalesInvoiceWhereInput = {
      companyId,
      deletedAt: null,
    };

    if (query.partyId) where.partyId = query.partyId;
    if (query.status) where.status = query.status;
    if (query.fromDate || query.toDate) {
      where.invoiceDate = {
        ...(query.fromDate && { gte: new Date(query.fromDate) }),
        ...(query.toDate && { lte: new Date(query.toDate) }),
      };
    }

    if (query.search) {
      where.OR = [
        { invoiceNumber: { contains: query.search, mode: 'insensitive' } },
        { irn: { contains: query.search, mode: 'insensitive' } },
        { party: { name: { contains: query.search, mode: 'insensitive' } } },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.salesInvoice.count({ where }),
      this.prisma.salesInvoice.findMany({
        where,
        skip: query.skip,
        take: query.take,
        orderBy: { [query.sortBy]: query.sortOrder },
        include: {
          party: { select: { id: true, name: true, code: true } },
          payments: true,
        },
      }),
    ]);

    return { total, data };
  }

  async updateSalesInvoiceStatus(
    companyId: string,
    id: string,
    status: string,
    updatedBy?: string,
  ) {
    return this.prisma.salesInvoice.update({
      where: { id, companyId },
      data: { status, updatedBy, version: { increment: 1 } },
      include: { party: true, items: true },
    });
  }

  // --- Payment Receipts ---
  async createPaymentReceipt(companyId: string, dto: CreatePaymentReceiptDto, createdBy?: string) {
    return this.prisma.$transaction(async (tx) => {
      const paymentAmount = new Prisma.Decimal(dto.amount);

      const receipt = await tx.paymentReceipt.create({
        data: {
          companyId,
          receiptNumber: dto.receiptNumber,
          partyId: dto.partyId,
          invoiceId: dto.invoiceId,
          paymentMethod: dto.paymentMethod,
          amount: paymentAmount,
          referenceNumber: dto.referenceNumber,
          receivedDate: new Date(dto.receivedDate),
          notes: dto.notes,
          createdBy,
        },
      });

      // If linked to an invoice, reconcile balance
      if (dto.invoiceId) {
        const invoice = await tx.salesInvoice.findUnique({
          where: { id: dto.invoiceId },
        });

        if (invoice) {
          const newPaid = invoice.paidAmount.plus(paymentAmount);
          const newBalance = invoice.grandTotal.minus(newPaid);
          const newStatus = newBalance.lte(0) ? 'PAID' : 'PARTIALLY_PAID';

          await tx.salesInvoice.update({
            where: { id: dto.invoiceId },
            data: {
              paidAmount: newPaid,
              balanceAmount: newBalance.gte(0) ? newBalance : new Prisma.Decimal(0),
              status: newStatus,
              updatedBy: createdBy,
              version: { increment: 1 },
            },
          });
        }
      }

      return receipt;
    });
  }

  async findPaymentReceiptByNumber(companyId: string, receiptNumber: string) {
    return this.prisma.paymentReceipt.findFirst({
      where: { receiptNumber, companyId, deletedAt: null },
    });
  }

  async listPaymentReceipts(companyId: string, query: QueryPaymentReceiptDto) {
    const where: Prisma.PaymentReceiptWhereInput = {
      companyId,
      deletedAt: null,
    };

    if (query.partyId) where.partyId = query.partyId;
    if (query.invoiceId) where.invoiceId = query.invoiceId;

    const [total, data] = await Promise.all([
      this.prisma.paymentReceipt.count({ where }),
      this.prisma.paymentReceipt.findMany({
        where,
        skip: query.skip,
        take: query.take,
        orderBy: { receivedDate: 'desc' },
        include: {
          party: { select: { id: true, name: true, code: true } },
          invoice: {
            select: { id: true, invoiceNumber: true, grandTotal: true, balanceAmount: true },
          },
        },
      }),
    ]);

    return { total, data };
  }

  // --- Quotations ---
  async createQuotation(companyId: string, dto: CreateQuotationDto, createdBy?: string) {
    const { computedItems, subtotal, discountTotal, taxTotal, grandTotal } =
      this.calculateOrderItems(dto.items);

    return this.prisma.quotation.create({
      data: {
        companyId,
        quoteNumber: dto.quoteNumber,
        partyId: dto.partyId,
        dealId: dto.dealId,
        quoteDate: new Date(dto.quoteDate),
        validUntil: new Date(dto.validUntil),
        status: 'DRAFT',
        currency: dto.currency ?? 'INR',
        subtotal,
        discountTotal,
        taxTotal,
        grandTotal,
        terms: dto.terms,
        notes: dto.notes,
        customFields: (dto.customFields as Prisma.InputJsonValue) ?? {},
        createdBy,
        items: {
          create: computedItems.map((item) => ({
            companyId,
            productId: item.productId,
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            discount: item.discount,
            taxRate: item.taxRate,
            taxAmount: item.taxAmount,
            lineTotal: item.lineTotal,
          })),
        },
      },
      include: {
        party: true,
        deal: true,
        items: { include: { product: true } },
      },
    });
  }

  async findQuotationById(companyId: string, id: string) {
    return this.prisma.quotation.findFirst({
      where: { id, companyId, deletedAt: null },
      include: {
        party: true,
        deal: true,
        items: { include: { product: true } },
        salesOrders: true,
      },
    });
  }

  async findQuotationByNumber(companyId: string, quoteNumber: string) {
    return this.prisma.quotation.findFirst({
      where: { quoteNumber, companyId, deletedAt: null },
    });
  }

  async listQuotations(companyId: string, query: QueryQuotationDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.QuotationWhereInput = {
      companyId,
      deletedAt: null,
      ...(query.status ? { status: query.status } : {}),
      ...(query.partyId ? { partyId: query.partyId } : {}),
    };

    const [total, data] = await Promise.all([
      this.prisma.quotation.count({ where }),
      this.prisma.quotation.findMany({
        where,
        skip,
        take: limit,
        orderBy: { quoteDate: 'desc' },
        include: {
          party: { select: { id: true, name: true, code: true } },
          deal: { select: { id: true, dealNumber: true, title: true } },
        },
      }),
    ]);

    return { total, data, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async updateQuotationStatus(companyId: string, id: string, status: string) {
    return this.prisma.quotation.updateMany({
      where: { id, companyId },
      data: { status },
    });
  }

  // --- Delivery Notes ---
  async createDeliveryNote(companyId: string, dto: CreateDeliveryNoteDto, createdBy?: string) {
    return this.prisma.deliveryNote.create({
      data: {
        companyId,
        deliveryNumber: dto.deliveryNumber,
        salesOrderId: dto.salesOrderId,
        partyId: dto.partyId,
        warehouseId: dto.warehouseId,
        deliveryDate: new Date(dto.deliveryDate),
        status: 'DRAFT',
        trackingNumber: dto.trackingNumber,
        transporter: dto.transporter,
        notes: dto.notes,
        createdBy,
        items: {
          create: dto.items.map((i) => ({
            companyId,
            productId: i.productId,
            quantity: new Prisma.Decimal(i.quantity),
          })),
        },
      },
      include: {
        party: true,
        warehouse: true,
        salesOrder: true,
        items: { include: { product: true } },
      },
    });
  }

  async findDeliveryNoteById(companyId: string, id: string) {
    return this.prisma.deliveryNote.findFirst({
      where: { id, companyId },
      include: {
        party: true,
        warehouse: true,
        salesOrder: true,
        items: { include: { product: true } },
      },
    });
  }

  async findDeliveryNoteByNumber(companyId: string, deliveryNumber: string) {
    return this.prisma.deliveryNote.findFirst({
      where: { deliveryNumber, companyId },
    });
  }

  async listDeliveryNotes(companyId: string, query: QueryDeliveryNoteDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.DeliveryNoteWhereInput = {
      companyId,
      ...(query.status ? { status: query.status } : {}),
      ...(query.partyId ? { partyId: query.partyId } : {}),
    };

    const [total, data] = await Promise.all([
      this.prisma.deliveryNote.count({ where }),
      this.prisma.deliveryNote.findMany({
        where,
        skip,
        take: limit,
        orderBy: { deliveryDate: 'desc' },
        include: {
          party: { select: { id: true, name: true, code: true } },
          warehouse: { select: { id: true, name: true, code: true } },
          salesOrder: { select: { id: true, orderNumber: true } },
        },
      }),
    ]);

    return { total, data, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async updateDeliveryNoteStatus(companyId: string, id: string, status: string) {
    return this.prisma.deliveryNote.updateMany({
      where: { id, companyId },
      data: { status },
    });
  }

  // --- Credit Notes ---
  async createCreditNote(companyId: string, dto: CreateCreditNoteDto, createdBy?: string) {
    return this.prisma.$transaction(async (tx) => {
      const note = await tx.creditNote.create({
        data: {
          companyId,
          noteNumber: dto.noteNumber,
          invoiceId: dto.invoiceId,
          partyId: dto.partyId,
          date: new Date(dto.date),
          amount: new Prisma.Decimal(dto.amount),
          reason: dto.reason,
          status: 'ISSUED',
          notes: dto.notes,
          createdBy,
        },
        include: {
          party: true,
          invoice: true,
        },
      });

      // Adjust invoice balanceAmount
      const invoice = await tx.salesInvoice.findFirst({
        where: { id: dto.invoiceId, companyId },
      });

      if (invoice) {
        const newBalance = Math.max(0, Number(invoice.balanceAmount) - dto.amount);
        const newStatus = newBalance <= 0 ? 'PAID' : 'PARTIALLY_PAID';

        await tx.salesInvoice.update({
          where: { id: invoice.id },
          data: {
            balanceAmount: new Prisma.Decimal(newBalance),
            status: newStatus,
          },
        });
      }

      return note;
    });
  }

  async findCreditNoteById(companyId: string, id: string) {
    return this.prisma.creditNote.findFirst({
      where: { id, companyId },
      include: {
        party: true,
        invoice: true,
      },
    });
  }

  async findCreditNoteByNumber(companyId: string, noteNumber: string) {
    return this.prisma.creditNote.findFirst({
      where: { noteNumber, companyId },
    });
  }

  async listCreditNotes(companyId: string, query: QueryCreditNoteDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.CreditNoteWhereInput = {
      companyId,
      ...(query.invoiceId ? { invoiceId: query.invoiceId } : {}),
      ...(query.partyId ? { partyId: query.partyId } : {}),
    };

    const [total, data] = await Promise.all([
      this.prisma.creditNote.count({ where }),
      this.prisma.creditNote.findMany({
        where,
        skip,
        take: limit,
        orderBy: { date: 'desc' },
        include: {
          party: { select: { id: true, name: true, code: true } },
          invoice: { select: { id: true, invoiceNumber: true, grandTotal: true } },
        },
      }),
    ]);

    return { total, data, page, limit, totalPages: Math.ceil(total / limit) };
  }
}
