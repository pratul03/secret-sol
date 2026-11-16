import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { CreateWarehouseDto, CreateWarehouseLocationDto, UpdateWarehouseDto } from './dto';
import { InventoryService } from './inventory.service';

@ApiTags('ERP - Warehouses')
@ApiBearerAuth()
@RequireFeature(FEATURE.INVENTORY)
@Controller('api/v1/inventory/warehouses')
export class WarehousesController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post()
  @ApiOperation({ summary: 'Create a warehouse / fulfillment center' })
  @RequirePermission('inventory.warehouses.create')
  async createWarehouse(
    @CompanyId() companyId: string,
    @Body() dto: CreateWarehouseDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.inventoryService.createWarehouse(companyId, dto, actor);
  }

  @Get()
  @ApiOperation({ summary: 'List all warehouses in company' })
  @RequirePermission('inventory.warehouses.read')
  async listWarehouses(@CompanyId() companyId: string) {
    return this.inventoryService.listWarehouses(companyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get warehouse details by ID' })
  @RequirePermission('inventory.warehouses.read')
  async getWarehouseById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.inventoryService.getWarehouseById(companyId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update warehouse profile' })
  @RequirePermission('inventory.warehouses.update')
  async updateWarehouse(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: UpdateWarehouseDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.inventoryService.updateWarehouse(companyId, id, dto, actor);
  }

  @Post(':id/locations')
  @ApiOperation({ summary: 'Add a bin / rack / location to warehouse' })
  @RequirePermission('inventory.warehouses.update')
  async createLocation(
    @CompanyId() companyId: string,
    @Param('id') warehouseId: string,
    @Body() dto: CreateWarehouseLocationDto,
  ) {
    return this.inventoryService.createLocation(companyId, warehouseId, dto);
  }

  @Get(':id/locations')
  @ApiOperation({ summary: 'List locations within a warehouse' })
  @RequirePermission('inventory.warehouses.read')
  async listLocations(@CompanyId() companyId: string, @Param('id') warehouseId: string) {
    return this.inventoryService.listLocations(companyId, warehouseId);
  }
}
