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
  CreateDebitNoteDto,
  CreateGoodsReceiptDto,
  CreatePurchaseOrderDto,
  CreateVendorBillDto,
  QueryDebitNoteDto,
  QueryGoodsReceiptDto,
  QueryPurchaseOrderDto,
  QueryVendorBillDto,
} from './dto';
import { PurchaseRepository } from './purchase.repository';

@Injectable()
export class PurchaseService {
  constructor(
    private readonly repository: PurchaseRepository,
    private readonly auditService: AuditService,
    private readonly eventBus: EventBusService,
  ) {}

  // --- Purchase Orders ---
  async createPurchaseOrder(
    companyId: string,
    dto: CreatePurchaseOrderDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findPurchaseOrderByNumber(companyId, dto.poNumber);
    if (existing) {
      throw new ConflictException(`Purchase Order with number "${dto.poNumber}" already exists`);
    }

    const order = await this.repository.createPurchaseOrder(companyId, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'purchase.order.created',
      entity: 'purchase_order',
      entityId: order.id,
      after: {
        poNumber: order.poNumber,
        grandTotal: order.grandTotal,
        partyId: order.partyId,
      },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'purchase.order.created',
        companyId,
        aggregateId: order.id,
        aggregateType: 'purchase_order',
        payload: {
          poNumber: order.poNumber,
          grandTotal: Number(order.grandTotal),
          partyId: order.partyId,
        },
      }),
    );

    return order;
  }

  async getPurchaseOrderById(companyId: string, id: string) {
    const order = await this.repository.findPurchaseOrderById(companyId, id);
    if (!order) {
      throw new NotFoundException(`Purchase Order with ID "${id}" not found`);
    }
    return order;
  }

  async listPurchaseOrders(companyId: string, query: QueryPurchaseOrderDto) {
    const { total, data } = await this.repository.listPurchaseOrders(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  async approvePurchaseOrder(
    companyId: string,
    id: string,
    actor?: { id?: string; email?: string },
  ) {
    const order = await this.getPurchaseOrderById(companyId, id);
    if (order.status !== 'DRAFT' && order.status !== 'PENDING_APPROVAL') {
      throw new BadRequestException(`Cannot approve order in status "${order.status}"`);
    }

    const updated = await this.repository.updatePurchaseOrderStatus(
      companyId,
      id,
      'APPROVED',
      actor?.id,
    );

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'purchase.order.approved',
      entity: 'purchase_order',
      entityId: id,
      before: { status: order.status },
      after: { status: 'APPROVED' },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'purchase.order.approved',
        companyId,
        aggregateId: id,
        aggregateType: 'purchase_order',
        payload: { poNumber: order.poNumber, grandTotal: Number(order.grandTotal) },
      }),
    );

    return updated;
  }

  async cancelPurchaseOrder(
    companyId: string,
    id: string,
    actor?: { id?: string; email?: string },
  ) {
    const order = await this.getPurchaseOrderById(companyId, id);
    if (order.status === 'CANCELLED' || order.status === 'RECEIVED') {
      throw new BadRequestException(`Cannot cancel order in status "${order.status}"`);
    }

    const updated = await this.repository.updatePurchaseOrderStatus(
      companyId,
      id,
      'CANCELLED',
      actor?.id,
    );

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'purchase.order.cancelled',
      entity: 'purchase_order',
      entityId: id,
      before: { status: order.status },
      after: { status: 'CANCELLED' },
    });

    return updated;
  }

  // --- Goods Receipt Notes (GRN) ---
  async createGoodsReceipt(
    companyId: string,
    dto: CreateGoodsReceiptDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findGoodsReceiptByNumber(companyId, dto.grnNumber);
    if (existing) {
      throw new ConflictException(`GRN with number "${dto.grnNumber}" already exists`);
    }

    if (dto.purchaseOrderId) {
      await this.getPurchaseOrderById(companyId, dto.purchaseOrderId);
    }

    const grn = await this.repository.createGoodsReceipt(companyId, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'purchase.grn.completed',
      entity: 'goods_receipt_note',
      entityId: grn.id,
      after: {
        grnNumber: grn.grnNumber,
        warehouseId: grn.warehouseId,
        purchaseOrderId: grn.purchaseOrderId,
      },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'purchase.grn.completed',
        companyId,
        aggregateId: grn.id,
        aggregateType: 'goods_receipt_note',
        payload: {
          grnNumber: grn.grnNumber,
          warehouseId: grn.warehouseId,
          purchaseOrderId: grn.purchaseOrderId ?? '',
        },
      }),
    );

    return grn;
  }

  async getGoodsReceiptById(companyId: string, id: string) {
    const grn = await this.repository.findGoodsReceiptById(companyId, id);
    if (!grn) {
      throw new NotFoundException(`Goods Receipt Note with ID "${id}" not found`);
    }
    return grn;
  }

  async listGoodsReceipts(companyId: string, query: QueryGoodsReceiptDto) {
    const { total, data } = await this.repository.listGoodsReceipts(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  // --- Vendor Bills ---
  async createVendorBill(
    companyId: string,
    dto: CreateVendorBillDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findVendorBillByNumber(companyId, dto.billNumber);
    if (existing) {
      throw new ConflictException(`Vendor Bill with number "${dto.billNumber}" already exists`);
    }

    if (dto.purchaseOrderId) {
      await this.getPurchaseOrderById(companyId, dto.purchaseOrderId);
    }

    const bill = await this.repository.createVendorBill(companyId, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'purchase.bill.created',
      entity: 'vendor_bill',
      entityId: bill.id,
      after: {
        billNumber: bill.billNumber,
        grandTotal: bill.grandTotal,
        partyId: bill.partyId,
      },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'purchase.bill.created',
        companyId,
        aggregateId: bill.id,
        aggregateType: 'vendor_bill',
        payload: {
          billNumber: bill.billNumber,
          grandTotal: Number(bill.grandTotal),
          partyId: bill.partyId,
        },
      }),
    );

    return bill;
  }

  async getVendorBillById(companyId: string, id: string) {
    const bill = await this.repository.findVendorBillById(companyId, id);
    if (!bill) {
      throw new NotFoundException(`Vendor Bill with ID "${id}" not found`);
    }
    return bill;
  }

  async listVendorBills(companyId: string, query: QueryVendorBillDto) {
    const { total, data } = await this.repository.listVendorBills(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  async approveVendorBill(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const bill = await this.getVendorBillById(companyId, id);
    if (bill.status !== 'DRAFT') {
      throw new BadRequestException(`Cannot approve bill in status "${bill.status}"`);
    }

    const updated = await this.repository.updateVendorBillStatus(
      companyId,
      id,
      'APPROVED',
      actor?.id,
    );

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'purchase.bill.approved',
      entity: 'vendor_bill',
      entityId: id,
      before: { status: bill.status },
      after: { status: 'APPROVED' },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'purchase.bill.approved',
        companyId,
        aggregateId: id,
        aggregateType: 'vendor_bill',
        payload: {
          billNumber: bill.billNumber,
          grandTotal: Number(bill.grandTotal),
          partyId: bill.partyId,
        },
      }),
    );

    return updated;
  }

  // --- Debit Notes ---
  async createDebitNote(
    companyId: string,
    dto: CreateDebitNoteDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findDebitNoteByNumber(companyId, dto.noteNumber);
    if (existing) {
      throw new ConflictException(`Debit Note with number "${dto.noteNumber}" already exists`);
    }

    const note = await this.repository.createDebitNote(companyId, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'purchase.debit_note.created',
      entity: 'debit_note',
      entityId: note.id,
      after: {
        noteNumber: note.noteNumber,
        billId: note.billId,
        amount: note.amount,
      },
    });

    return note;
  }

  async getDebitNoteById(companyId: string, id: string) {
    const note = await this.repository.findDebitNoteById(companyId, id);
    if (!note) {
      throw new NotFoundException(`Debit note ${id} not found`);
    }
    return note;
  }

  async listDebitNotes(companyId: string, query: QueryDebitNoteDto) {
    return this.repository.listDebitNotes(companyId, query);
  }
}
