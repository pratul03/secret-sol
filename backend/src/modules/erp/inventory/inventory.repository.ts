import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import {
  CreateCategoryDto,
  CreateProductDto,
  CreateUomDto,
  CreateWarehouseDto,
  CreateWarehouseLocationDto,
  QueryProductDto,
  QueryStockDto,
  QueryStockMovementDto,
  UpdateCategoryDto,
  UpdateProductDto,
  UpdateWarehouseDto,
} from './dto';

@Injectable()
export class InventoryRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  // --- UOM ---
  async createUom(companyId: string, dto: CreateUomDto) {
    if (dto.isDefault) {
      await this.prisma.unitOfMeasurement.updateMany({
        where: { companyId },
        data: { isDefault: false },
      });
    }

    return this.prisma.unitOfMeasurement.create({
      data: {
        companyId,
        name: dto.name,
        symbol: dto.symbol.toUpperCase(),
        isDefault: dto.isDefault ?? false,
      },
    });
  }

  async listUoms(companyId: string) {
    return this.prisma.unitOfMeasurement.findMany({
      where: { companyId, deletedAt: null },
      orderBy: { name: 'asc' },
    });
  }

  async findUomById(companyId: string, id: string) {
    return this.prisma.unitOfMeasurement.findFirst({
      where: { id, companyId, deletedAt: null },
    });
  }

  // --- Categories ---
  async createCategory(companyId: string, dto: CreateCategoryDto) {
    return this.prisma.productCategory.create({
      data: {
        companyId,
        name: dto.name,
        code: dto.code.toUpperCase(),
        description: dto.description,
        parentId: dto.parentId,
      },
      include: { parent: true },
    });
  }

  async listCategories(companyId: string) {
    return this.prisma.productCategory.findMany({
      where: { companyId, deletedAt: null },
      include: { children: true },
      orderBy: { name: 'asc' },
    });
  }

  async findCategoryById(companyId: string, id: string) {
    return this.prisma.productCategory.findFirst({
      where: { id, companyId, deletedAt: null },
      include: { children: true, parent: true },
    });
  }

  async updateCategory(companyId: string, id: string, dto: UpdateCategoryDto) {
    return this.prisma.productCategory.update({
      where: { id, companyId },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.code && { code: dto.code.toUpperCase() }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.parentId !== undefined && { parentId: dto.parentId }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
    });
  }

  // --- Products ---
  async createProduct(companyId: string, dto: CreateProductDto, createdBy?: string) {
    return this.prisma.product.create({
      data: {
        companyId,
        name: dto.name,
        sku: dto.sku.toUpperCase(),
        barcode: dto.barcode,
        description: dto.description,
        categoryId: dto.categoryId,
        uomId: dto.uomId,
        taxRateId: dto.taxRateId,
        hsnCode: dto.hsnCode,
        costPrice: new Prisma.Decimal(dto.costPrice ?? 0),
        sellingPrice: new Prisma.Decimal(dto.sellingPrice ?? 0),
        isStocked: dto.isStocked ?? true,
        reorderLevel: new Prisma.Decimal(dto.reorderLevel ?? 0),
        reorderQuantity: new Prisma.Decimal(dto.reorderQuantity ?? 0),
        customFields: (dto.customFields as Prisma.InputJsonValue) ?? {},
        createdBy,
      },
      include: {
        uom: true,
        category: true,
        taxRate: true,
      },
    });
  }

  async findProductById(companyId: string, id: string) {
    return this.prisma.product.findFirst({
      where: { id, companyId, deletedAt: null },
      include: {
        uom: true,
        category: true,
        taxRate: true,
        stockItems: {
          include: { warehouse: true },
        },
      },
    });
  }

  async findProductBySku(companyId: string, sku: string) {
    return this.prisma.product.findFirst({
      where: { sku: sku.toUpperCase(), companyId, deletedAt: null },
    });
  }

  async listProducts(companyId: string, query: QueryProductDto) {
    const where: Prisma.ProductWhereInput = {
      companyId,
      deletedAt: null,
    };

    if (query.categoryId) where.categoryId = query.categoryId;
    if (query.isStocked !== undefined) where.isStocked = query.isStocked;
    if (query.isActive !== undefined) where.isActive = query.isActive;

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { sku: { contains: query.search, mode: 'insensitive' } },
        { barcode: { contains: query.search, mode: 'insensitive' } },
        { hsnCode: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        skip: query.skip,
        take: query.take,
        orderBy: { [query.sortBy]: query.sortOrder },
        include: {
          uom: true,
          category: true,
          taxRate: true,
        },
      }),
    ]);

    return { total, data };
  }

  async updateProduct(companyId: string, id: string, dto: UpdateProductDto, updatedBy?: string) {
    return this.prisma.product.update({
      where: { id, companyId },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.sku && { sku: dto.sku.toUpperCase() }),
        ...(dto.barcode !== undefined && { barcode: dto.barcode }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.categoryId !== undefined && { categoryId: dto.categoryId }),
        ...(dto.uomId && { uomId: dto.uomId }),
        ...(dto.taxRateId !== undefined && { taxRateId: dto.taxRateId }),
        ...(dto.hsnCode !== undefined && { hsnCode: dto.hsnCode }),
        ...(dto.costPrice !== undefined && { costPrice: new Prisma.Decimal(dto.costPrice) }),
        ...(dto.sellingPrice !== undefined && {
          sellingPrice: new Prisma.Decimal(dto.sellingPrice),
        }),
        ...(dto.isStocked !== undefined && { isStocked: dto.isStocked }),
        ...(dto.reorderLevel !== undefined && {
          reorderLevel: new Prisma.Decimal(dto.reorderLevel),
        }),
        ...(dto.reorderQuantity !== undefined && {
          reorderQuantity: new Prisma.Decimal(dto.reorderQuantity),
        }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.customFields && { customFields: dto.customFields as Prisma.InputJsonValue }),
        updatedBy,
        version: { increment: 1 },
      },
      include: {
        uom: true,
        category: true,
        taxRate: true,
      },
    });
  }

  async softDeleteProduct(companyId: string, id: string, deletedBy?: string) {
    return this.prisma.product.update({
      where: { id, companyId },
      data: {
        deletedAt: new Date(),
        updatedBy: deletedBy,
      },
    });
  }

  // --- Warehouses ---
  async createWarehouse(companyId: string, dto: CreateWarehouseDto, createdBy?: string) {
    if (dto.isDefault) {
      await this.prisma.warehouse.updateMany({
        where: { companyId },
        data: { isDefault: false },
      });
    }

    return this.prisma.warehouse.create({
      data: {
        companyId,
        name: dto.name,
        code: dto.code.toUpperCase(),
        address: dto.address,
        city: dto.city,
        state: dto.state,
        pincode: dto.pincode,
        isDefault: dto.isDefault ?? false,
        createdBy,
      },
      include: { locations: true },
    });
  }

  async listWarehouses(companyId: string) {
    return this.prisma.warehouse.findMany({
      where: { companyId, deletedAt: null },
      include: { locations: true },
      orderBy: { name: 'asc' },
    });
  }

  async findWarehouseById(companyId: string, id: string) {
    return this.prisma.warehouse.findFirst({
      where: { id, companyId, deletedAt: null },
      include: { locations: true },
    });
  }

  async findWarehouseByCode(companyId: string, code: string) {
    return this.prisma.warehouse.findFirst({
      where: { code: code.toUpperCase(), companyId, deletedAt: null },
    });
  }

  async updateWarehouse(
    companyId: string,
    id: string,
    dto: UpdateWarehouseDto,
    updatedBy?: string,
  ) {
    return this.prisma.warehouse.update({
      where: { id, companyId },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.code && { code: dto.code.toUpperCase() }),
        ...(dto.address !== undefined && { address: dto.address }),
        ...(dto.city !== undefined && { city: dto.city }),
        ...(dto.state !== undefined && { state: dto.state }),
        ...(dto.pincode !== undefined && { pincode: dto.pincode }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.isDefault !== undefined && { isDefault: dto.isDefault }),
        updatedBy,
      },
    });
  }

  async createLocation(companyId: string, warehouseId: string, dto: CreateWarehouseLocationDto) {
    return this.prisma.warehouseLocation.create({
      data: {
        companyId,
        warehouseId,
        name: dto.name,
        code: dto.code.toUpperCase(),
      },
    });
  }

  async listLocations(companyId: string, warehouseId: string) {
    return this.prisma.warehouseLocation.findMany({
      where: { companyId, warehouseId, deletedAt: null },
      orderBy: { code: 'asc' },
    });
  }

  // --- Stock Items & Ledger ---
  async getStockItem(companyId: string, warehouseId: string, productId: string) {
    return this.prisma.stockItem.findUnique({
      where: {
        warehouseId_productId: { warehouseId, productId },
      },
    });
  }

  async listStockItems(companyId: string, query: QueryStockDto) {
    const where: Prisma.StockItemWhereInput = { companyId };
    if (query.warehouseId) where.warehouseId = query.warehouseId;
    if (query.productId) where.productId = query.productId;

    const [total, data] = await Promise.all([
      this.prisma.stockItem.count({ where }),
      this.prisma.stockItem.findMany({
        where,
        skip: query.skip,
        take: query.take,
        include: { warehouse: true, product: { include: { uom: true } } },
      }),
    ]);

    return { total, data };
  }

  async listStockMovements(companyId: string, query: QueryStockMovementDto) {
    const where: Prisma.StockMovementWhereInput = { companyId };
    if (query.warehouseId) where.warehouseId = query.warehouseId;
    if (query.productId) where.productId = query.productId;
    if (query.movementType) where.movementType = query.movementType;

    const [total, data] = await Promise.all([
      this.prisma.stockMovement.count({ where }),
      this.prisma.stockMovement.findMany({
        where,
        skip: query.skip,
        take: query.take,
        orderBy: { createdAt: 'desc' },
        include: { warehouse: true, product: true },
      }),
    ]);

    return { total, data };
  }

  /**
   * Adjust stock to a physical count value within a transaction.
   */
  async adjustStock(
    companyId: string,
    warehouseId: string,
    productId: string,
    newQuantity: number,
    reason?: string,
    userId?: string,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const current = await tx.stockItem.findUnique({
        where: { warehouseId_productId: { warehouseId, productId } },
      });

      const currentQty = current ? Number(current.quantity) : 0;
      const difference = newQuantity - currentQty;
      const newQtyDecimal = new Prisma.Decimal(newQuantity);

      const updatedStock = await tx.stockItem.upsert({
        where: { warehouseId_productId: { warehouseId, productId } },
        create: {
          companyId,
          warehouseId,
          productId,
          quantity: newQtyDecimal,
          availableQuantity: newQtyDecimal,
          lastCountAt: new Date(),
        },
        update: {
          quantity: newQtyDecimal,
          availableQuantity: newQtyDecimal.minus(current?.reservedQuantity ?? 0),
          lastCountAt: new Date(),
        },
      });

      await tx.stockMovement.create({
        data: {
          companyId,
          warehouseId,
          productId,
          movementType: 'ADJUSTMENT',
          quantity: new Prisma.Decimal(difference),
          balanceAfter: newQtyDecimal,
          referenceType: 'ADJUSTMENT',
          notes: reason ?? 'Physical stock adjustment',
          createdBy: userId,
        },
      });

      return updatedStock;
    });
  }

  /**
   * Transfer stock between warehouses within a transaction.
   */
  async transferStock(
    companyId: string,
    fromWarehouseId: string,
    toWarehouseId: string,
    productId: string,
    quantity: number,
    notes?: string,
    userId?: string,
  ) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Check source stock
      const source = await tx.stockItem.findUnique({
        where: { warehouseId_productId: { warehouseId: fromWarehouseId, productId } },
      });

      const sourceQty = source ? Number(source.availableQuantity) : 0;
      if (sourceQty < quantity) {
        throw new Error(
          `Insufficient available stock in source warehouse: available ${sourceQty}, requested ${quantity}`,
        );
      }

      const qtyDecimal = new Prisma.Decimal(quantity);
      const newSourceQty = new Prisma.Decimal(Number(source!.quantity) - quantity);
      const newSourceAvail = new Prisma.Decimal(Number(source!.availableQuantity) - quantity);

      // 2. Reduce from source
      await tx.stockItem.update({
        where: { warehouseId_productId: { warehouseId: fromWarehouseId, productId } },
        data: {
          quantity: newSourceQty,
          availableQuantity: newSourceAvail,
        },
      });

      // 3. Log TRANSFER_OUT
      await tx.stockMovement.create({
        data: {
          companyId,
          warehouseId: fromWarehouseId,
          productId,
          movementType: 'TRANSFER_OUT',
          quantity: qtyDecimal.negated(),
          balanceAfter: newSourceQty,
          referenceType: 'STOCK_TRANSFER',
          notes: notes ?? `Transfer to warehouse ${toWarehouseId}`,
          createdBy: userId,
        },
      });

      // 4. Increase at target warehouse
      const target = await tx.stockItem.findUnique({
        where: { warehouseId_productId: { warehouseId: toWarehouseId, productId } },
      });

      const newTargetQty = target ? target.quantity.plus(qtyDecimal) : qtyDecimal;
      const newTargetAvail = target ? target.availableQuantity.plus(qtyDecimal) : qtyDecimal;

      const targetStock = await tx.stockItem.upsert({
        where: { warehouseId_productId: { warehouseId: toWarehouseId, productId } },
        create: {
          companyId,
          warehouseId: toWarehouseId,
          productId,
          quantity: qtyDecimal,
          availableQuantity: qtyDecimal,
        },
        update: {
          quantity: newTargetQty,
          availableQuantity: newTargetAvail,
        },
      });

      // 5. Log TRANSFER_IN
      await tx.stockMovement.create({
        data: {
          companyId,
          warehouseId: toWarehouseId,
          productId,
          movementType: 'TRANSFER_IN',
          quantity: qtyDecimal,
          balanceAfter: newTargetQty,
          referenceType: 'STOCK_TRANSFER',
          notes: notes ?? `Transfer from warehouse ${fromWarehouseId}`,
          createdBy: userId,
        },
      });

      return targetStock;
    });
  }
}
