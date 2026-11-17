import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { CreateSalesOrderDto, QuerySalesOrderDto } from './dto';
import { SalesService } from './sales.service';

@ApiTags('ERP - Sales Orders')
@ApiBearerAuth()
@RequireFeature(FEATURE.SALES)
@Controller('api/v1/sales/orders')
export class SalesOrdersController {
  constructor(private readonly salesService: SalesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new Sales Order' })
  @RequirePermission('sales.orders.create')
  async createSalesOrder(
    @CompanyId() companyId: string,
    @Body() dto: CreateSalesOrderDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.salesService.createSalesOrder(companyId, dto, actor);
  }

  @Get()
  @ApiOperation({ summary: 'List sales orders with filtering and pagination' })
  @RequirePermission('sales.orders.read')
  async listSalesOrders(@CompanyId() companyId: string, @Query() query: QuerySalesOrderDto) {
    return this.salesService.listSalesOrders(companyId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get Sales Order details by ID' })
  @RequirePermission('sales.orders.read')
  async getSalesOrderById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.salesService.getSalesOrderById(companyId, id);
  }

  @Post(':id/confirm')
  @ApiOperation({ summary: 'Confirm a draft sales order' })
  @RequirePermission('sales.orders.update')
  async confirmSalesOrder(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.salesService.confirmSalesOrder(companyId, id, actor);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Cancel a sales order' })
  @RequirePermission('sales.orders.update')
  async cancelSalesOrder(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.salesService.cancelSalesOrder(companyId, id, actor);
  }
}
