import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuditService } from '@/core/audit/audit.service';
import { buildPaginatedResponse } from '@/core/common/utils';
import { EventBusService, GenericDomainEvent } from '@/core/events';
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
import { SalesRepository } from './sales.repository';

@Injectable()
export class SalesService {
  constructor(
    private readonly repository: SalesRepository,
    private readonly auditService: AuditService,
    private readonly eventBus: EventBusService,
  ) {}

  // --- Sales Orders ---
  async createSalesOrder(
    companyId: string,
    dto: CreateSalesOrderDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findSalesOrderByNumber(companyId, dto.orderNumber);
    if (existing) {
      throw new ConflictException(`Sales Order with number "${dto.orderNumber}" already exists`);
    }

    const order = await this.repository.createSalesOrder(companyId, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'sales.order.created',
      entity: 'sales_order',
      entityId: order.id,
      after: {
        orderNumber: order.orderNumber,
        grandTotal: order.grandTotal,
        partyId: order.partyId,
      },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'sales.order.created',
        companyId,
        aggregateId: order.id,
        aggregateType: 'sales_order',
        payload: {
          orderNumber: order.orderNumber,
          grandTotal: Number(order.grandTotal),
          partyId: order.partyId,
        },
      }),
    );

    return order;
  }

  async getSalesOrderById(companyId: string, id: string) {
    const order = await this.repository.findSalesOrderById(companyId, id);
    if (!order) {
      throw new NotFoundException(`Sales Order with ID "${id}" not found`);
    }
    return order;
  }

  async listSalesOrders(companyId: string, query: QuerySalesOrderDto) {
    const { total, data } = await this.repository.listSalesOrders(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  async confirmSalesOrder(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const order = await this.getSalesOrderById(companyId, id);
    if (order.status !== 'DRAFT') {
      throw new BadRequestException(`Cannot confirm order in status "${order.status}"`);
    }

    const updated = await this.repository.updateSalesOrderStatus(
      companyId,
      id,
      'CONFIRMED',
      actor?.id,
    );

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'sales.order.confirmed',
      entity: 'sales_order',
      entityId: id,
      before: { status: order.status },
      after: { status: 'CONFIRMED' },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'sales.order.confirmed',
        companyId,
        aggregateId: id,
        aggregateType: 'sales_order',
        payload: { orderNumber: order.orderNumber, grandTotal: Number(order.grandTotal) },
      }),
    );

    return updated;
  }

  async cancelSalesOrder(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const order = await this.getSalesOrderById(companyId, id);
    if (order.status === 'CANCELLED' || order.status === 'DELIVERED') {
      throw new BadRequestException(`Cannot cancel order in status "${order.status}"`);
    }

    const updated = await this.repository.updateSalesOrderStatus(
      companyId,
      id,
      'CANCELLED',
      actor?.id,
    );

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'sales.order.cancelled',
      entity: 'sales_order',
      entityId: id,
      before: { status: order.status },
      after: { status: 'CANCELLED' },
    });

    return updated;
  }

  // --- Sales Invoices ---
  async createSalesInvoice(
    companyId: string,
    dto: CreateSalesInvoiceDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findSalesInvoiceByNumber(companyId, dto.invoiceNumber);
    if (existing) {
      throw new ConflictException(
        `Sales Invoice with number "${dto.invoiceNumber}" already exists`,
      );
    }

    const invoice = await this.repository.createSalesInvoice(companyId, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'sales.invoice.created',
      entity: 'sales_invoice',
      entityId: invoice.id,
      after: {
        invoiceNumber: invoice.invoiceNumber,
        grandTotal: invoice.grandTotal,
        partyId: invoice.partyId,
      },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'sales.invoice.created',
        companyId,
        aggregateId: invoice.id,
        aggregateType: 'sales_invoice',
        payload: {
          invoiceNumber: invoice.invoiceNumber,
          grandTotal: Number(invoice.grandTotal),
          partyId: invoice.partyId,
        },
      }),
    );

    return invoice;
  }

  async getSalesInvoiceById(companyId: string, id: string) {
    const invoice = await this.repository.findSalesInvoiceById(companyId, id);
    if (!invoice) {
      throw new NotFoundException(`Sales Invoice with ID "${id}" not found`);
    }
    return invoice;
  }

  async listSalesInvoices(companyId: string, query: QuerySalesInvoiceDto) {
    const { total, data } = await this.repository.listSalesInvoices(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  async issueSalesInvoice(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const invoice = await this.getSalesInvoiceById(companyId, id);
    if (invoice.status !== 'DRAFT') {
      throw new BadRequestException(`Cannot issue invoice in status "${invoice.status}"`);
    }

    const updated = await this.repository.updateSalesInvoiceStatus(
      companyId,
      id,
      'ISSUED',
      actor?.id,
    );

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'sales.invoice.issued',
      entity: 'sales_invoice',
      entityId: id,
      before: { status: invoice.status },
      after: { status: 'ISSUED' },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'sales.invoice.issued',
        companyId,
        aggregateId: id,
        aggregateType: 'sales_invoice',
        payload: { invoiceNumber: invoice.invoiceNumber, grandTotal: Number(invoice.grandTotal) },
      }),
    );

    return updated;
  }

  // --- Payment Receipts ---
  async createPaymentReceipt(
    companyId: string,
    dto: CreatePaymentReceiptDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findPaymentReceiptByNumber(companyId, dto.receiptNumber);
    if (existing) {
      throw new ConflictException(
        `Payment receipt with number "${dto.receiptNumber}" already exists`,
      );
    }

    if (dto.invoiceId) {
      await this.getSalesInvoiceById(companyId, dto.invoiceId);
    }

    const receipt = await this.repository.createPaymentReceipt(companyId, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'payment.received',
      entity: 'payment_receipt',
      entityId: receipt.id,
      after: {
        receiptNumber: receipt.receiptNumber,
        amount: receipt.amount,
        partyId: receipt.partyId,
        invoiceId: receipt.invoiceId,
      },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'payment.received',
        companyId,
        aggregateId: receipt.id,
        aggregateType: 'payment_receipt',
        payload: {
          receiptNumber: receipt.receiptNumber,
          amount: Number(receipt.amount),
          invoiceId: receipt.invoiceId,
        },
      }),
    );

    return receipt;
  }

  async listPaymentReceipts(companyId: string, query: QueryPaymentReceiptDto) {
    const { total, data } = await this.repository.listPaymentReceipts(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  // --- Quotations ---
  async createQuotation(
    companyId: string,
    dto: CreateQuotationDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findQuotationByNumber(companyId, dto.quoteNumber);
    if (existing) {
      throw new ConflictException(`Quotation with number "${dto.quoteNumber}" already exists`);
    }

    const quotation = await this.repository.createQuotation(companyId, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'sales.quotation.created',
      entity: 'quotation',
      entityId: quotation.id,
      after: {
        quoteNumber: quotation.quoteNumber,
        grandTotal: quotation.grandTotal,
        partyId: quotation.partyId,
      },
    });

    return quotation;
  }

  async getQuotationById(companyId: string, id: string) {
    const quotation = await this.repository.findQuotationById(companyId, id);
    if (!quotation) {
      throw new NotFoundException(`Quotation ${id} not found`);
    }
    return quotation;
  }

  async listQuotations(companyId: string, query: QueryQuotationDto) {
    return this.repository.listQuotations(companyId, query);
  }

  async updateQuotationStatus(
    companyId: string,
    id: string,
    status: string,
    actor?: { id?: string; email?: string },
  ) {
    const quotation = await this.getQuotationById(companyId, id);
    await this.repository.updateQuotationStatus(companyId, id, status);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'sales.quotation.status_updated',
      entity: 'quotation',
      entityId: id,
      before: { status: quotation.status },
      after: { status },
    });

    return { message: `Quotation status updated to ${status}` };
  }

  async convertQuotationToOrder(
    companyId: string,
    id: string,
    actor?: { id?: string; email?: string },
  ) {
    const quotation = await this.getQuotationById(companyId, id);

    const orderNumber = `SO-${Date.now().toString().slice(-6)}`;
    const order = await this.repository.createSalesOrder(
      companyId,
      {
        orderNumber,
        partyId: quotation.partyId,
        quotationId: quotation.id,
        orderDate: new Date().toISOString(),
        currency: quotation.currency,
        items: quotation.items.map((item) => ({
          productId: item.productId,
          description: item.description ?? undefined,
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
          discount: Number(item.discount),
          taxRate: Number(item.taxRate),
        })),
        notes: `Converted from quotation ${quotation.quoteNumber}. ${quotation.notes ?? ''}`,
      },
      actor?.id,
    );

    await this.repository.updateQuotationStatus(companyId, id, 'ACCEPTED');

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'sales.quotation.converted_to_order',
      entity: 'quotation',
      entityId: id,
      after: { salesOrderId: order.id, orderNumber: order.orderNumber },
    });

    return order;
  }

  // --- Delivery Notes ---
  async createDeliveryNote(
    companyId: string,
    dto: CreateDeliveryNoteDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findDeliveryNoteByNumber(companyId, dto.deliveryNumber);
    if (existing) {
      throw new ConflictException(
        `Delivery Note with number "${dto.deliveryNumber}" already exists`,
      );
    }

    const note = await this.repository.createDeliveryNote(companyId, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'sales.delivery_note.created',
      entity: 'delivery_note',
      entityId: note.id,
      after: { deliveryNumber: note.deliveryNumber, warehouseId: note.warehouseId },
    });

    return note;
  }

  async getDeliveryNoteById(companyId: string, id: string) {
    const note = await this.repository.findDeliveryNoteById(companyId, id);
    if (!note) {
      throw new NotFoundException(`Delivery note ${id} not found`);
    }
    return note;
  }

  async listDeliveryNotes(companyId: string, query: QueryDeliveryNoteDto) {
    return this.repository.listDeliveryNotes(companyId, query);
  }

  async dispatchDeliveryNote(
    companyId: string,
    id: string,
    actor?: { id?: string; email?: string },
  ) {
    const note = await this.getDeliveryNoteById(companyId, id);
    if (note.status === 'DISPATCHED' || note.status === 'DELIVERED') {
      throw new BadRequestException(`Delivery note is already ${note.status}`);
    }

    await this.repository.updateDeliveryNoteStatus(companyId, id, 'DISPATCHED');

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'sales.delivery_note.dispatched',
      entity: 'delivery_note',
      entityId: id,
      after: { status: 'DISPATCHED' },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'sales.delivery_note.dispatched',
        companyId,
        aggregateId: id,
        aggregateType: 'delivery_note',
        payload: {
          deliveryNumber: note.deliveryNumber,
          warehouseId: note.warehouseId,
          itemsCount: note.items.length,
        },
      }),
    );

    return { message: 'Delivery note dispatched successfully' };
  }

  // --- Credit Notes ---
  async createCreditNote(
    companyId: string,
    dto: CreateCreditNoteDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findCreditNoteByNumber(companyId, dto.noteNumber);
    if (existing) {
      throw new ConflictException(`Credit Note with number "${dto.noteNumber}" already exists`);
    }

    const note = await this.repository.createCreditNote(companyId, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'sales.credit_note.created',
      entity: 'credit_note',
      entityId: note.id,
      after: {
        noteNumber: note.noteNumber,
        invoiceId: note.invoiceId,
        amount: note.amount,
      },
    });

    return note;
  }

  async getCreditNoteById(companyId: string, id: string) {
    const note = await this.repository.findCreditNoteById(companyId, id);
    if (!note) {
      throw new NotFoundException(`Credit note ${id} not found`);
    }
    return note;
  }

  async listCreditNotes(companyId: string, query: QueryCreditNoteDto) {
    return this.repository.listCreditNotes(companyId, query);
  }
}
