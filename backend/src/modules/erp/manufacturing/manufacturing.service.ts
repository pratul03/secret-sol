import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuditService } from '@/core/audit/audit.service';
import { EventBusService, GenericDomainEvent } from '@/core/events';
import {
  CompleteProductionOrderDto,
  CreateBomDto,
  CreateProductionOrderDto,
  QueryProductionOrderDto,
} from './dto';
import { ManufacturingRepository } from './manufacturing.repository';

@Injectable()
export class ManufacturingService {
  constructor(
    private readonly repository: ManufacturingRepository,
    private readonly auditService: AuditService,
    private readonly eventBus: EventBusService,
  ) {}

  // --- BOM ---
  async createBom(companyId: string, dto: CreateBomDto, actor?: { id?: string; email?: string }) {
    const existing = await this.repository.findBomByNumber(companyId, dto.bomNumber);
    if (existing) {
      throw new ConflictException(`BOM with number "${dto.bomNumber}" already exists`);
    }

    const bom = await this.repository.createBom(companyId, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'manufacturing.bom.created',
      entity: 'bill_of_material',
      entityId: bom.id,
      after: { bomNumber: bom.bomNumber, productId: bom.productId },
    });

    return bom;
  }

  async getBomById(companyId: string, id: string) {
    const bom = await this.repository.findBomById(companyId, id);
    if (!bom) throw new NotFoundException(`BOM ${id} not found`);
    return bom;
  }

  async listBoms(companyId: string) {
    return this.repository.listBoms(companyId);
  }

  // --- Production Orders ---
  async createProductionOrder(
    companyId: string,
    dto: CreateProductionOrderDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findProductionOrderByNumber(companyId, dto.orderNumber);
    if (existing) {
      throw new ConflictException(`Work Order "${dto.orderNumber}" already exists`);
    }

    const order = await this.repository.createProductionOrder(companyId, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'manufacturing.production_order.created',
      entity: 'production_order',
      entityId: order.id,
      after: {
        orderNumber: order.orderNumber,
        productId: order.productId,
        targetQuantity: order.targetQuantity,
      },
    });

    return order;
  }

  async getProductionOrderById(companyId: string, id: string) {
    const order = await this.repository.findProductionOrderById(companyId, id);
    if (!order) throw new NotFoundException(`Production order ${id} not found`);
    return order;
  }

  async listProductionOrders(companyId: string, query: QueryProductionOrderDto) {
    return this.repository.listProductionOrders(companyId, query);
  }

  async startProductionOrder(
    companyId: string,
    id: string,
    actor?: { id?: string; email?: string },
  ) {
    const order = await this.getProductionOrderById(companyId, id);
    if (order.status !== 'DRAFT' && order.status !== 'PLANNED') {
      throw new BadRequestException(`Cannot start production order in status ${order.status}`);
    }

    await this.repository.updateOrderStatus(companyId, id, 'IN_PROGRESS');

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'manufacturing.production_order.started',
      entity: 'production_order',
      entityId: id,
      after: { status: 'IN_PROGRESS' },
    });

    return { message: 'Production order is now in progress' };
  }

  async completeProductionOrder(
    companyId: string,
    id: string,
    dto: CompleteProductionOrderDto,
    actor?: { id?: string; email?: string },
  ) {
    const order = await this.getProductionOrderById(companyId, id);
    if (order.status === 'COMPLETED') {
      throw new BadRequestException('Production order is already completed');
    }

    const completed = await this.repository.completeProductionOrder(companyId, id, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'manufacturing.production_order.completed',
      entity: 'production_order',
      entityId: id,
      after: {
        status: 'COMPLETED',
        actualQuantity: completed.actualQuantity,
        scrapQuantity: completed.scrapQuantity,
      },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'manufacturing.production_order.completed',
        companyId,
        aggregateId: id,
        aggregateType: 'production_order',
        payload: {
          orderNumber: order.orderNumber,
          actualQuantity: Number(completed.actualQuantity),
          warehouseId: order.warehouseId,
        },
      }),
    );

    return completed;
  }
}
