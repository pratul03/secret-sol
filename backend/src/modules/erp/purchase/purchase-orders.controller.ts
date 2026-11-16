import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { CreatePurchaseOrderDto, QueryPurchaseOrderDto } from './dto';
import { PurchaseService } from './purchase.service';

@ApiTags('ERP - Purchase Orders')
@ApiBearerAuth()
@RequireFeature(FEATURE.PURCHASE)
@Controller('api/v1/purchase/orders')
export class PurchaseOrdersController {
  constructor(private readonly purchaseService: PurchaseService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new Purchase Order' })
  @RequirePermission('purchase.orders.create')
  async createPurchaseOrder(
    @CompanyId() companyId: string,
    @Body() dto: CreatePurchaseOrderDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.purchaseService.createPurchaseOrder(companyId, dto, actor);
  }

  @Get()
  @ApiOperation({ summary: 'List purchase orders with filtering and pagination' })
  @RequirePermission('purchase.orders.read')
  async listPurchaseOrders(@CompanyId() companyId: string, @Query() query: QueryPurchaseOrderDto) {
    return this.purchaseService.listPurchaseOrders(companyId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get Purchase Order details by ID' })
  @RequirePermission('purchase.orders.read')
  async getPurchaseOrderById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.purchaseService.getPurchaseOrderById(companyId, id);
  }

  @Post(':id/approve')
  @ApiOperation({ summary: 'Approve a draft purchase order' })
  @RequirePermission('purchase.orders.update')
  async approvePurchaseOrder(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.purchaseService.approvePurchaseOrder(companyId, id, actor);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Cancel a purchase order' })
  @RequirePermission('purchase.orders.update')
  async cancelPurchaseOrder(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.purchaseService.cancelPurchaseOrder(companyId, id, actor);
  }
}
