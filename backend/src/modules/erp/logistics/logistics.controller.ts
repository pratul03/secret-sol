import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { CreateShipmentDto, DeliverShipmentDto, QueryShipmentDto } from './dto';
import { LogisticsService } from './logistics.service';

@ApiTags('ERP - Logistics & Shipments')
@ApiBearerAuth()
@RequireFeature(FEATURE.LOGISTICS)
@Controller('api/v1/logistics')
export class LogisticsController {
  constructor(private readonly logisticsService: LogisticsService) {}

  @Post('shipments')
  @ApiOperation({ summary: 'Create a new shipment / dispatch record' })
  @RequirePermission('logistics.shipments.create')
  async createShipment(
    @CompanyId() companyId: string,
    @Body() dto: CreateShipmentDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.logisticsService.createShipment(companyId, dto, actor);
  }

  @Get('shipments')
  @ApiOperation({ summary: 'List shipments with pagination and filters' })
  @RequirePermission('logistics.shipments.read')
  async listShipments(@CompanyId() companyId: string, @Query() query: QueryShipmentDto) {
    return this.logisticsService.listShipments(companyId, query);
  }

  @Get('shipments/:id')
  @ApiOperation({ summary: 'Get shipment details by ID' })
  @RequirePermission('logistics.shipments.read')
  async getShipmentById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.logisticsService.getShipmentById(companyId, id);
  }

  @Post('shipments/:id/dispatch')
  @ApiOperation({ summary: 'Mark shipment as dispatched / in-transit' })
  @RequirePermission('logistics.shipments.update')
  async dispatchShipment(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.logisticsService.dispatchShipment(companyId, id, actor);
  }

  @Post('shipments/:id/deliver')
  @ApiOperation({ summary: 'Mark shipment as delivered with Proof of Delivery (POD)' })
  @RequirePermission('logistics.shipments.update')
  async deliverShipment(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: DeliverShipmentDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.logisticsService.deliverShipment(companyId, id, dto, actor);
  }
}
