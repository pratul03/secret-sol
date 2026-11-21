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
  CreateCategoryDto,
  CreateProductDto,
  CreateUomDto,
  CreateWarehouseDto,
  CreateWarehouseLocationDto,
  QueryProductDto,
  QueryStockDto,
  QueryStockMovementDto,
  StockAdjustmentDto,
  StockTransferDto,
  UpdateCategoryDto,
  UpdateProductDto,
  UpdateWarehouseDto,
} from './dto';
import { InventoryRepository } from './inventory.repository';

@Injectable()
export class InventoryService {
  constructor(
    private readonly repository: InventoryRepository,
    private readonly auditService: AuditService,
    private readonly eventBus: EventBusService,
  ) {}

  // --- UOM ---
  async createUom(companyId: string, dto: CreateUomDto) {
    return this.repository.createUom(companyId, dto);
  }

  async listUoms(companyId: string) {
    const uoms = await this.repository.listUoms(companyId);
    if (!uoms || uoms.length === 0) {
      const defaultUom = await this.repository.createUom(companyId, {
        name: 'Pieces',
        symbol: 'PCS',
        isDefault: true,
      });
      return [defaultUom];
    }
    return uoms;
  }

  // --- Categories ---
  async createCategory(companyId: string, dto: CreateCategoryDto) {
    if (dto.parentId) {
      const parent = await this.repository.findCategoryById(companyId, dto.parentId);
      if (!parent) {
        throw new NotFoundException(`Parent category ${dto.parentId} not found`);
      }
    }
    return this.repository.createCategory(companyId, dto);
  }

  async listCategories(companyId: string) {
    const cats = await this.repository.listCategories(companyId);
    if (!cats || cats.length === 0) {
      const defaultCat = await this.repository.createCategory(companyId, {
        name: 'General',
        code: 'GEN',
        description: 'Default Product Category',
      });
      return [defaultCat];
    }
    return cats;
  }

  async updateCategory(companyId: string, id: string, dto: UpdateCategoryDto) {
    const category = await this.repository.findCategoryById(companyId, id);
    if (!category) {
      throw new NotFoundException(`Category ${id} not found`);
    }
    return this.repository.updateCategory(companyId, id, dto);
  }

  // --- Products ---
  async createProduct(
    companyId: string,
    dto: CreateProductDto,
    actor?: { id?: string; email?: string },
  ) {
    const existingSku = await this.repository.findProductBySku(companyId, dto.sku);
    if (existingSku) {
      throw new ConflictException(`Product with SKU "${dto.sku}" already exists`);
    }

    let uom = dto.uomId ? await this.repository.findUomById(companyId, dto.uomId) : null;
    if (!uom) {
      const existingUoms = await this.repository.listUoms(companyId);
      if (existingUoms.length > 0) {
        uom = existingUoms.find((u) => u.isDefault) || existingUoms[0];
        dto.uomId = uom.id;
      } else {
        uom = await this.repository.createUom(companyId, {
          name: 'Pieces',
          symbol: 'PCS',
          isDefault: true,
        });
        dto.uomId = uom.id;
      }
    }

    if (dto.categoryId) {
      const cat = await this.repository.findCategoryById(companyId, dto.categoryId);
      if (!cat) {
        dto.categoryId = undefined;
      }
    }

    const product = await this.repository.createProduct(companyId, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'product.created',
      entity: 'product',
      entityId: product.id,
      after: product as unknown as Record<string, unknown>,
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'product.created',
        companyId,
        aggregateId: product.id,
        aggregateType: 'product',
        payload: { sku: product.sku, name: product.name, isStocked: product.isStocked },
      }),
    );

    return product;
  }

  async getProductById(companyId: string, id: string) {
    const product = await this.repository.findProductById(companyId, id);
    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }
    return product;
  }

  async listProducts(companyId: string, query: QueryProductDto) {
    const { total, data } = await this.repository.listProducts(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  async updateProduct(
    companyId: string,
    id: string,
    dto: UpdateProductDto,
    actor?: { id?: string; email?: string },
  ) {
    const before = await this.getProductById(companyId, id);

    if (dto.sku && dto.sku !== before.sku) {
      const duplicate = await this.repository.findProductBySku(companyId, dto.sku);
      if (duplicate && duplicate.id !== id) {
        throw new ConflictException(`Product with SKU "${dto.sku}" already exists`);
      }
    }

    const updated = await this.repository.updateProduct(companyId, id, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'product.updated',
      entity: 'product',
      entityId: id,
      before: before as unknown as Record<string, unknown>,
      after: updated as unknown as Record<string, unknown>,
    });

    return updated;
  }

  async deleteProduct(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const product = await this.getProductById(companyId, id);
    await this.repository.softDeleteProduct(companyId, id, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'product.deleted',
      entity: 'product',
      entityId: id,
      before: product as unknown as Record<string, unknown>,
    });

    return {
      success: true,
      message: `Product ${product.name} (${product.sku}) removed successfully`,
    };
  }

  // --- Warehouses ---
  async createWarehouse(
    companyId: string,
    dto: CreateWarehouseDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findWarehouseByCode(companyId, dto.code);
    if (existing) {
      throw new ConflictException(`Warehouse with code "${dto.code}" already exists`);
    }
    return this.repository.createWarehouse(companyId, dto, actor?.id);
  }

  async listWarehouses(companyId: string) {
    const warehouses = await this.repository.listWarehouses(companyId);
    if (!warehouses || warehouses.length === 0) {
      const defaultWh = await this.repository.createWarehouse(companyId, {
        name: 'Main Central Warehouse',
        code: 'MWH-01',
        isDefault: true,
      });
      return [defaultWh];
    }
    return warehouses;
  }

  async getWarehouseById(companyId: string, id: string) {
    const wh = await this.repository.findWarehouseById(companyId, id);
    if (!wh) {
      throw new NotFoundException(`Warehouse with ID "${id}" not found`);
    }
    return wh;
  }

  async updateWarehouse(
    companyId: string,
    id: string,
    dto: UpdateWarehouseDto,
    actor?: { id?: string; email?: string },
  ) {
    await this.getWarehouseById(companyId, id);
    return this.repository.updateWarehouse(companyId, id, dto, actor?.id);
  }

  async createLocation(companyId: string, warehouseId: string, dto: CreateWarehouseLocationDto) {
    await this.getWarehouseById(companyId, warehouseId);
    return this.repository.createLocation(companyId, warehouseId, dto);
  }

  async listLocations(companyId: string, warehouseId: string) {
    await this.getWarehouseById(companyId, warehouseId);
    return this.repository.listLocations(companyId, warehouseId);
  }

  // --- Stock Ledger & Balance ---
  async listStockItems(companyId: string, query: QueryStockDto) {
    const { total, data } = await this.repository.listStockItems(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  async listStockMovements(companyId: string, query: QueryStockMovementDto) {
    const { total, data } = await this.repository.listStockMovements(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  async adjustStock(
    companyId: string,
    dto: StockAdjustmentDto,
    actor?: { id?: string; email?: string },
  ) {
    if (!dto.warehouseId) {
      const warehouses = await this.listWarehouses(companyId);
      dto.warehouseId = warehouses[0]?.id;
    }
    await this.getWarehouseById(companyId, dto.warehouseId);
    await this.getProductById(companyId, dto.productId);

    const updated = await this.repository.adjustStock(
      companyId,
      dto.warehouseId,
      dto.productId,
      dto.newQuantity,
      dto.reason,
      actor?.id,
    );

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'stock.adjusted',
      entity: 'stock_item',
      entityId: updated.id,
      after: updated as unknown as Record<string, unknown>,
    });

    return updated;
  }

  async transferStock(
    companyId: string,
    dto: StockTransferDto,
    actor?: { id?: string; email?: string },
  ) {
    if (dto.fromWarehouseId === dto.toWarehouseId) {
      throw new BadRequestException('Source and destination warehouses cannot be the same');
    }

    await this.getWarehouseById(companyId, dto.fromWarehouseId);
    await this.getWarehouseById(companyId, dto.toWarehouseId);
    await this.getProductById(companyId, dto.productId);

    try {
      const result = await this.repository.transferStock(
        companyId,
        dto.fromWarehouseId,
        dto.toWarehouseId,
        dto.productId,
        dto.quantity,
        dto.notes,
        actor?.id,
      );

      await this.auditService.log({
        companyId,
        actorId: actor?.id,
        actorEmail: actor?.email,
        action: 'stock.transferred',
        entity: 'stock_item',
        entityId: result.id,
        after: {
          fromWarehouseId: dto.fromWarehouseId,
          toWarehouseId: dto.toWarehouseId,
          productId: dto.productId,
          quantity: dto.quantity,
        },
      });

      return result;
    } catch (err) {
      throw new BadRequestException((err as Error).message);
    }
  }
}
