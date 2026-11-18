import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import { CreateShipmentDto, DeliverShipmentDto, QueryShipmentDto } from './dto';

@Injectable()
export class LogisticsRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  async createShipment(companyId: string, dto: CreateShipmentDto, createdBy?: string) {
    return this.prisma.shipment.create({
      data: {
        companyId,
        shipmentNumber: dto.shipmentNumber,
        deliveryNoteId: dto.deliveryNoteId,
        partyId: dto.partyId,
        carrier: dto.carrier,
        trackingNumber: dto.trackingNumber,
        vehicleNumber: dto.vehicleNumber,
        driverName: dto.driverName,
        driverPhone: dto.driverPhone,
        dispatchDate: dto.dispatchDate ? new Date(dto.dispatchDate) : null,
        status: 'PENDING',
        notes: dto.notes,
        createdBy,
      },
      include: {
        party: { select: { id: true, name: true, code: true } },
        deliveryNote: { select: { id: true, deliveryNumber: true } },
      },
    });
  }

  async findShipmentById(companyId: string, id: string) {
    return this.prisma.shipment.findFirst({
      where: { id, companyId },
      include: {
        party: true,
        deliveryNote: { include: { items: { include: { product: true } } } },
      },
    });
  }

  async findShipmentByNumber(companyId: string, shipmentNumber: string) {
    return this.prisma.shipment.findFirst({
      where: { shipmentNumber, companyId },
    });
  }

  async listShipments(companyId: string, query: QueryShipmentDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.ShipmentWhereInput = {
      companyId,
      ...(query.status ? { status: query.status } : {}),
      ...(query.partyId ? { partyId: query.partyId } : {}),
    };

    const [total, data] = await Promise.all([
      this.prisma.shipment.count({ where }),
      this.prisma.shipment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          party: { select: { id: true, name: true, code: true } },
          deliveryNote: { select: { id: true, deliveryNumber: true } },
        },
      }),
    ]);

    return { total, data, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async updateShipmentStatus(
    companyId: string,
    id: string,
    status: string,
    extraData: Partial<Prisma.ShipmentUpdateInput> = {},
  ) {
    return this.prisma.shipment.update({
      where: { id },
      data: {
        status,
        ...extraData,
      },
    });
  }

  async deliverShipment(companyId: string, id: string, dto: DeliverShipmentDto) {
    return this.prisma.shipment.update({
      where: { id },
      data: {
        status: 'DELIVERED',
        podUrl: dto.podUrl,
        deliveredDate: dto.deliveredDate ? new Date(dto.deliveredDate) : new Date(),
      },
      include: { party: true, deliveryNote: true },
    });
  }
}
