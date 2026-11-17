import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import {
  CompleteProductionOrderDto,
  CreateBomDto,
  CreateProductionOrderDto,
  QueryProductionOrderDto,
} from './dto';
import { ManufacturingService } from './manufacturing.service';

@ApiTags('ERP - Manufacturing')
@ApiBearerAuth()
@RequireFeature(FEATURE.MANUFACTURING)
@Controller('api/v1/manufacturing')
export class ManufacturingController {
  constructor(private readonly manufacturingService: ManufacturingService) {}

  // --- BOM ---
  @Post('boms')
  @ApiOperation({ summary: 'Create a Bill of Materials (BOM)' })
  @RequirePermission('manufacturing.boms.create')
  async createBom(
    @CompanyId() companyId: string,
    @Body() dto: CreateBomDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.manufacturingService.createBom(companyId, dto, actor);
  }

  @Get('boms')
  @ApiOperation({ summary: 'List Bills of Materials' })
  @RequirePermission('manufacturing.boms.read')
  async listBoms(@CompanyId() companyId: string) {
    return this.manufacturingService.listBoms(companyId);
  }

  @Get('boms/:id')
  @ApiOperation({ summary: 'Get Bill of Materials details by ID' })
  @RequirePermission('manufacturing.boms.read')
  async getBomById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.manufacturingService.getBomById(companyId, id);
  }

  // --- Production Orders ---
  @Post('orders')
  @ApiOperation({ summary: 'Create a Production / Work Order' })
  @RequirePermission('manufacturing.orders.create')
  async createProductionOrder(
    @CompanyId() companyId: string,
    @Body() dto: CreateProductionOrderDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.manufacturingService.createProductionOrder(companyId, dto, actor);
  }

  @Get('orders')
  @ApiOperation({ summary: 'List production orders with pagination and filtering' })
  @RequirePermission('manufacturing.orders.read')
  async listProductionOrders(
    @CompanyId() companyId: string,
    @Query() query: QueryProductionOrderDto,
  ) {
    return this.manufacturingService.listProductionOrders(companyId, query);
  }

  @Get('orders/:id')
  @ApiOperation({ summary: 'Get production order details by ID' })
  @RequirePermission('manufacturing.orders.read')
  async getProductionOrderById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.manufacturingService.getProductionOrderById(companyId, id);
  }

  @Post('orders/:id/start')
  @ApiOperation({ summary: 'Start production work order' })
  @RequirePermission('manufacturing.orders.update')
  async startProductionOrder(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.manufacturingService.startProductionOrder(companyId, id, actor);
  }

  @Post('orders/:id/complete')
  @ApiOperation({
    summary: 'Complete production order: auto-issues raw materials & receipts finished goods',
  })
  @RequirePermission('manufacturing.orders.update')
  async completeProductionOrder(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: CompleteProductionOrderDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.manufacturingService.completeProductionOrder(companyId, id, dto, actor);
  }
}
