import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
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

@Injectable()
export class PurchaseRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  // --- Calculations Helper ---
  private calculateItems(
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

  // --- Purchase Orders ---
  async createPurchaseOrder(companyId: string, dto: CreatePurchaseOrderDto, createdBy?: string) {
    const { computedItems, subtotal, taxTotal, discountTotal, grandTotal } = this.calculateItems(
      dto.items,
    );

    return this.prisma.purchaseOrder.create({
      data: {
        companyId,
        poNumber: dto.poNumber,
        partyId: dto.partyId,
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

  async findPurchaseOrderById(companyId: string, id: string) {
    return this.prisma.purchaseOrder.findFirst({
      where: { id, companyId, deletedAt: null },
      include: {
        party: true,
        items: { include: { product: true } },
        grns: true,
        bills: true,
      },
    });
  }

  async findPurchaseOrderByNumber(companyId: string, poNumber: string) {
    return this.prisma.purchaseOrder.findFirst({
      where: { poNumber, companyId, deletedAt: null },
    });
  }

  async listPurchaseOrders(companyId: string, query: QueryPurchaseOrderDto) {
    const where: Prisma.PurchaseOrderWhereInput = {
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
        { poNumber: { contains: query.search, mode: 'insensitive' } },
        { party: { name: { contains: query.search, mode: 'insensitive' } } },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.purchaseOrder.count({ where }),
      this.prisma.purchaseOrder.findMany({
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

  async updatePurchaseOrderStatus(
    companyId: string,
    id: string,
    status: string,
    updatedBy?: string,
  ) {
    return this.prisma.purchaseOrder.update({
      where: { id, companyId },
      data: { status, updatedBy, version: { increment: 1 } },
      include: { party: true, items: true },
    });
  }

  // --- Goods Receipt Notes (GRN) & Stock Update ---
  async createGoodsReceipt(companyId: string, dto: CreateGoodsReceiptDto, createdBy?: string) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Create GRN master record
      const grn = await tx.goodsReceiptNote.create({
        data: {
          companyId,
          grnNumber: dto.grnNumber,
          purchaseOrderId: dto.purchaseOrderId,
          warehouseId: dto.warehouseId,
          receivedDate: new Date(dto.receivedDate),
          vendorChallanNo: dto.vendorChallanNo,
          vendorInvoiceNo: dto.vendorInvoiceNo,
          status: 'COMPLETED',
          notes: dto.notes,
          createdBy,
          items: {
            create: dto.items.map((item) => ({
              companyId,
              productId: item.productId,
              orderedQuantity: new Prisma.Decimal(item.orderedQuantity ?? 0),
              receivedQuantity: new Prisma.Decimal(item.receivedQuantity),
              acceptedQuantity: new Prisma.Decimal(item.acceptedQuantity),
              rejectedQuantity: new Prisma.Decimal(item.rejectedQuantity ?? 0),
              unitCost: new Prisma.Decimal(item.unitCost ?? 0),
            })),
          },
        },
        include: {
          items: { include: { product: true } },
          warehouse: true,
        },
      });

      // 2. Increase stock for accepted quantities & record movements
      for (const item of dto.items) {
        if (item.acceptedQuantity > 0) {
          const acceptedQty = new Prisma.Decimal(item.acceptedQuantity);

          const currentStock = await tx.stockItem.findUnique({
            where: {
              warehouseId_productId: {
                warehouseId: dto.warehouseId,
                productId: item.productId,
              },
            },
          });

          const newQty = currentStock ? currentStock.quantity.plus(acceptedQty) : acceptedQty;
          const newAvail = currentStock
            ? currentStock.availableQuantity.plus(acceptedQty)
            : acceptedQty;

          await tx.stockItem.upsert({
            where: {
              warehouseId_productId: {
                warehouseId: dto.warehouseId,
                productId: item.productId,
              },
            },
            create: {
              companyId,
              warehouseId: dto.warehouseId,
              productId: item.productId,
              quantity: acceptedQty,
              availableQuantity: acceptedQty,
            },
            update: {
              quantity: newQty,
              availableQuantity: newAvail,
            },
          });

          await tx.stockMovement.create({
            data: {
              companyId,
              warehouseId: dto.warehouseId,
              productId: item.productId,
              movementType: 'RECEIPT',
              quantity: acceptedQty,
              balanceAfter: newQty,
              unitCost: new Prisma.Decimal(item.unitCost ?? 0),
              referenceType: 'PURCHASE_GRN',
              referenceId: grn.id,
              notes: `Goods Receipt ${dto.grnNumber}`,
              createdBy,
            },
          });
        }
      }

      // 3. Update Purchase Order status to RECEIVED if all items received
      if (dto.purchaseOrderId) {
        await tx.purchaseOrder.update({
          where: { id: dto.purchaseOrderId },
          data: { status: 'RECEIVED', updatedBy: createdBy },
        });
      }

      return grn;
    });
  }

  async findGoodsReceiptById(companyId: string, id: string) {
    return this.prisma.goodsReceiptNote.findFirst({
      where: { id, companyId, deletedAt: null },
      include: {
        warehouse: true,
        purchaseOrder: true,
        items: { include: { product: true } },
      },
    });
  }

  async findGoodsReceiptByNumber(companyId: string, grnNumber: string) {
    return this.prisma.goodsReceiptNote.findFirst({
      where: { grnNumber, companyId, deletedAt: null },
    });
  }

  async listGoodsReceipts(companyId: string, query: QueryGoodsReceiptDto) {
    const where: Prisma.GoodsReceiptNoteWhereInput = {
      companyId,
      deletedAt: null,
    };

    if (query.warehouseId) where.warehouseId = query.warehouseId;
    if (query.purchaseOrderId) where.purchaseOrderId = query.purchaseOrderId;

    if (query.search) {
      where.OR = [
        { grnNumber: { contains: query.search, mode: 'insensitive' } },
        { vendorChallanNo: { contains: query.search, mode: 'insensitive' } },
        { vendorInvoiceNo: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.goodsReceiptNote.count({ where }),
      this.prisma.goodsReceiptNote.findMany({
        where,
        skip: query.skip,
        take: query.take,
        orderBy: { receivedDate: 'desc' },
        include: {
          warehouse: { select: { id: true, name: true, code: true } },
          purchaseOrder: { select: { id: true, poNumber: true } },
        },
      }),
    ]);

    return { total, data };
  }

  // --- Vendor Bills ---
  async createVendorBill(companyId: string, dto: CreateVendorBillDto, createdBy?: string) {
    const { computedItems, subtotal, taxTotal, discountTotal, grandTotal } = this.calculateItems(
      dto.items,
    );

    return this.prisma.vendorBill.create({
      data: {
        companyId,
        billNumber: dto.billNumber,
        purchaseOrderId: dto.purchaseOrderId,
        partyId: dto.partyId,
        billDate: new Date(dto.billDate),
        dueDate: new Date(dto.dueDate),
        vendorInvoiceNumber: dto.vendorInvoiceNumber,
        status: 'DRAFT',
        currency: dto.currency ?? 'INR',
        subtotal,
        taxTotal,
        discountTotal,
        grandTotal,
        paidAmount: new Prisma.Decimal(0),
        balanceAmount: grandTotal,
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

  async findVendorBillById(companyId: string, id: string) {
    return this.prisma.vendorBill.findFirst({
      where: { id, companyId, deletedAt: null },
      include: {
        party: true,
        purchaseOrder: true,
        items: { include: { product: true } },
      },
    });
  }

  async findVendorBillByNumber(companyId: string, billNumber: string) {
    return this.prisma.vendorBill.findFirst({
      where: { billNumber, companyId, deletedAt: null },
    });
  }

  async listVendorBills(companyId: string, query: QueryVendorBillDto) {
    const where: Prisma.VendorBillWhereInput = {
      companyId,
      deletedAt: null,
    };

    if (query.partyId) where.partyId = query.partyId;
    if (query.status) where.status = query.status;

    if (query.search) {
      where.OR = [
        { billNumber: { contains: query.search, mode: 'insensitive' } },
        { vendorInvoiceNumber: { contains: query.search, mode: 'insensitive' } },
        { party: { name: { contains: query.search, mode: 'insensitive' } } },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.vendorBill.count({ where }),
      this.prisma.vendorBill.findMany({
        where,
        skip: query.skip,
        take: query.take,
        orderBy: { [query.sortBy]: query.sortOrder },
        include: {
          party: { select: { id: true, name: true, code: true } },
        },
      }),
    ]);

    return { total, data };
  }

  async updateVendorBillStatus(companyId: string, id: string, status: string, updatedBy?: string) {
    return this.prisma.vendorBill.update({
      where: { id, companyId },
      data: { status, updatedBy, version: { increment: 1 } },
      include: { party: true, items: true },
    });
  }

  // --- Debit Notes ---
  async createDebitNote(companyId: string, dto: CreateDebitNoteDto, createdBy?: string) {
    return this.prisma.$transaction(async (tx) => {
      const note = await tx.debitNote.create({
        data: {
          companyId,
          noteNumber: dto.noteNumber,
          billId: dto.billId,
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
          bill: true,
        },
      });

      // Adjust bill balanceAmount
      const bill = await tx.vendorBill.findFirst({
        where: { id: dto.billId, companyId },
      });

      if (bill) {
        const newBalance = Math.max(0, Number(bill.balanceAmount) - dto.amount);
        const newStatus = newBalance <= 0 ? 'PAID' : 'PARTIALLY_PAID';

        await tx.vendorBill.update({
          where: { id: bill.id },
          data: {
            balanceAmount: new Prisma.Decimal(newBalance),
            status: newStatus,
          },
        });
      }

      return note;
    });
  }

  async findDebitNoteById(companyId: string, id: string) {
    return this.prisma.debitNote.findFirst({
      where: { id, companyId },
      include: {
        party: true,
        bill: true,
      },
    });
  }

  async findDebitNoteByNumber(companyId: string, noteNumber: string) {
    return this.prisma.debitNote.findFirst({
      where: { noteNumber, companyId },
    });
  }

  async listDebitNotes(companyId: string, query: QueryDebitNoteDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.DebitNoteWhereInput = {
      companyId,
      ...(query.billId ? { billId: query.billId } : {}),
      ...(query.partyId ? { partyId: query.partyId } : {}),
    };

    const [total, data] = await Promise.all([
      this.prisma.debitNote.count({ where }),
      this.prisma.debitNote.findMany({
        where,
        skip,
        take: limit,
        orderBy: { date: 'desc' },
        include: {
          party: { select: { id: true, name: true, code: true } },
          bill: { select: { id: true, billNumber: true, grandTotal: true } },
        },
      }),
    ]);

    return { total, data, page, limit, totalPages: Math.ceil(total / limit) };
  }
}
