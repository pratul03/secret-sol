import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuditService } from '@/core/audit/audit.service';
import { EventBusService, GenericDomainEvent } from '@/core/events';
import { CreateShipmentDto, DeliverShipmentDto, QueryShipmentDto } from './dto';
import { LogisticsRepository } from './logistics.repository';

@Injectable()
export class LogisticsService {
  constructor(
    private readonly repository: LogisticsRepository,
    private readonly auditService: AuditService,
    private readonly eventBus: EventBusService,
  ) {}

  async createShipment(
    companyId: string,
    dto: CreateShipmentDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findShipmentByNumber(companyId, dto.shipmentNumber);
    if (existing) {
      throw new ConflictException(`Shipment "${dto.shipmentNumber}" already exists`);
    }

    const shipment = await this.repository.createShipment(companyId, dto, actor?.id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'logistics.shipment.created',
      entity: 'shipment',
      entityId: shipment.id,
      after: {
        shipmentNumber: shipment.shipmentNumber,
        carrier: shipment.carrier,
        trackingNumber: shipment.trackingNumber,
      },
    });

    return shipment;
  }

  async getShipmentById(companyId: string, id: string) {
    const shipment = await this.repository.findShipmentById(companyId, id);
    if (!shipment) throw new NotFoundException(`Shipment ${id} not found`);
    return shipment;
  }

  async listShipments(companyId: string, query: QueryShipmentDto) {
    return this.repository.listShipments(companyId, query);
  }

  async dispatchShipment(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const shipment = await this.getShipmentById(companyId, id);
    if (shipment.status !== 'PENDING') {
      throw new BadRequestException(`Cannot dispatch shipment in status ${shipment.status}`);
    }

    const updated = await this.repository.updateShipmentStatus(companyId, id, 'DISPATCHED', {
      dispatchDate: new Date(),
    });

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'logistics.shipment.dispatched',
      entity: 'shipment',
      entityId: id,
      after: { status: 'DISPATCHED' },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'logistics.shipment.dispatched',
        companyId,
        aggregateId: id,
        aggregateType: 'shipment',
        payload: {
          shipmentNumber: shipment.shipmentNumber,
          carrier: shipment.carrier,
          trackingNumber: shipment.trackingNumber,
        },
      }),
    );

    return updated;
  }

  async deliverShipment(
    companyId: string,
    id: string,
    dto: DeliverShipmentDto,
    actor?: { id?: string; email?: string },
  ) {
    const shipment = await this.getShipmentById(companyId, id);
    if (shipment.status === 'DELIVERED') {
      throw new BadRequestException('Shipment is already delivered');
    }

    const updated = await this.repository.deliverShipment(companyId, id, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'logistics.shipment.delivered',
      entity: 'shipment',
      entityId: id,
      after: { status: 'DELIVERED', deliveredDate: updated.deliveredDate, podUrl: dto.podUrl },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'logistics.shipment.delivered',
        companyId,
        aggregateId: id,
        aggregateType: 'shipment',
        payload: {
          shipmentNumber: shipment.shipmentNumber,
          podUrl: dto.podUrl,
        },
      }),
    );

    return updated;
  }
}
