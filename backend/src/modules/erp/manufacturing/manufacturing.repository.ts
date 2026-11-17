import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import {
  CompleteProductionOrderDto,
  CreateBomDto,
  CreateProductionOrderDto,
  QueryProductionOrderDto,
} from './dto';

@Injectable()
export class ManufacturingRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  // --- BOM ---
  async createBom(companyId: string, dto: CreateBomDto, createdBy?: string) {
    return this.prisma.billOfMaterial.create({
      data: {
        companyId,
        bomNumber: dto.bomNumber,
        productId: dto.productId,
        quantity: new Prisma.Decimal(dto.quantity ?? 1),
        instructions: dto.instructions,
        isActive: dto.isActive ?? true,
        createdBy,
        items: {
          create: dto.items.map((i) => ({
            companyId,
            productId: i.productId,
            quantity: new Prisma.Decimal(i.quantity),
            scrapPercentage: new Prisma.Decimal(i.scrapPercentage ?? 0),
            notes: i.notes,
          })),
        },
      },
      include: {
        product: true,
        items: { include: { product: true } },
      },
    });
  }

  async findBomById(companyId: string, id: string) {
    return this.prisma.billOfMaterial.findFirst({
      where: { id, companyId, deletedAt: null },
      include: {
        product: true,
        items: { include: { product: true } },
      },
    });
  }

  async findBomByNumber(companyId: string, bomNumber: string) {
    return this.prisma.billOfMaterial.findFirst({
      where: { bomNumber, companyId, deletedAt: null },
    });
  }

  async listBoms(companyId: string) {
    return this.prisma.billOfMaterial.findMany({
      where: { companyId, deletedAt: null },
      include: {
        product: { select: { id: true, name: true, sku: true } },
        items: { select: { id: true, productId: true, quantity: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // --- Production Orders ---
  async createProductionOrder(
    companyId: string,
    dto: CreateProductionOrderDto,
    createdBy?: string,
  ) {
    return this.prisma.productionOrder.create({
      data: {
        companyId,
        orderNumber: dto.orderNumber,
        bomId: dto.bomId,
        productId: dto.productId,
        warehouseId: dto.warehouseId,
        targetQuantity: new Prisma.Decimal(dto.targetQuantity),
        startDate: dto.startDate ? new Date(dto.startDate) : null,
        notes: dto.notes,
        status: 'DRAFT',
        createdBy,
      },
      include: {
        product: true,
        warehouse: true,
        bom: { include: { items: true } },
      },
    });
  }

  async findProductionOrderById(companyId: string, id: string) {
    return this.prisma.productionOrder.findFirst({
      where: { id, companyId },
      include: {
        product: true,
        warehouse: true,
        bom: { include: { items: { include: { product: true } } } },
      },
    });
  }

  async findProductionOrderByNumber(companyId: string, orderNumber: string) {
    return this.prisma.productionOrder.findFirst({
      where: { orderNumber, companyId },
    });
  }

  async listProductionOrders(companyId: string, query: QueryProductionOrderDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.ProductionOrderWhereInput = {
      companyId,
      ...(query.status ? { status: query.status } : {}),
      ...(query.warehouseId ? { warehouseId: query.warehouseId } : {}),
    };

    const [total, data] = await Promise.all([
      this.prisma.productionOrder.count({ where }),
      this.prisma.productionOrder.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          product: { select: { id: true, name: true, sku: true } },
          warehouse: { select: { id: true, name: true, code: true } },
        },
      }),
    ]);

    return { total, data, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async updateOrderStatus(companyId: string, id: string, status: string) {
    return this.prisma.productionOrder.updateMany({
      where: { id, companyId },
      data: { status },
    });
  }

  async completeProductionOrder(companyId: string, id: string, dto: CompleteProductionOrderDto) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.productionOrder.findFirst({
        where: { id, companyId },
        include: { bom: { include: { items: true } } },
      });

      if (!order) throw new Error('Production order not found');

      // 1. If BOM exists, deduct raw materials from warehouse
      if (order.bom && order.bom.items.length > 0) {
        for (const rawItem of order.bom.items) {
          const requiredQty = Number(rawItem.quantity) * dto.actualQuantity;
          const currentStock = await tx.stockItem.findUnique({
            where: {
              warehouseId_productId: {
                warehouseId: order.warehouseId,
                productId: rawItem.productId,
              },
            },
          });
          const currentBalance = currentStock ? Number(currentStock.quantity) : 0;
          const balanceAfter = Math.max(0, currentBalance - requiredQty);

          await tx.stockItem.upsert({
            where: {
              warehouseId_productId: {
                warehouseId: order.warehouseId,
                productId: rawItem.productId,
              },
            },
            create: {
              companyId,
              warehouseId: order.warehouseId,
              productId: rawItem.productId,
              quantity: new Prisma.Decimal(balanceAfter),
            },
            update: {
              quantity: new Prisma.Decimal(balanceAfter),
            },
          });

          await tx.stockMovement.create({
            data: {
              companyId,
              productId: rawItem.productId,
              warehouseId: order.warehouseId,
              movementType: 'ISSUE',
              quantity: new Prisma.Decimal(-requiredQty),
              balanceAfter: new Prisma.Decimal(balanceAfter),
              referenceType: 'PRODUCTION_ORDER',
              referenceId: order.id,
              notes: `Consumed for Production Order ${order.orderNumber}`,
            },
          });
        }
      }

      // 2. Receipt finished goods into warehouse
      const fgStock = await tx.stockItem.findUnique({
        where: {
          warehouseId_productId: {
            warehouseId: order.warehouseId,
            productId: order.productId,
          },
        },
      });
      const fgCurrentBalance = fgStock ? Number(fgStock.quantity) : 0;
      const fgBalanceAfter = fgCurrentBalance + dto.actualQuantity;

      await tx.stockItem.upsert({
        where: {
          warehouseId_productId: {
            warehouseId: order.warehouseId,
            productId: order.productId,
          },
        },
        create: {
          companyId,
          warehouseId: order.warehouseId,
          productId: order.productId,
          quantity: new Prisma.Decimal(fgBalanceAfter),
        },
        update: {
          quantity: new Prisma.Decimal(fgBalanceAfter),
        },
      });

      await tx.stockMovement.create({
        data: {
          companyId,
          productId: order.productId,
          warehouseId: order.warehouseId,
          movementType: 'RECEIPT',
          quantity: new Prisma.Decimal(dto.actualQuantity),
          balanceAfter: new Prisma.Decimal(fgBalanceAfter),
          referenceType: 'PRODUCTION_ORDER',
          referenceId: order.id,
          notes: `Output from Production Order ${order.orderNumber}`,
        },
      });

      // 3. Mark order COMPLETED
      return tx.productionOrder.update({
        where: { id },
        data: {
          status: 'COMPLETED',
          actualQuantity: new Prisma.Decimal(dto.actualQuantity),
          scrapQuantity: new Prisma.Decimal(dto.scrapQuantity ?? 0),
          completedDate: new Date(),
        },
        include: { product: true, warehouse: true },
      });
    });
  }
}
