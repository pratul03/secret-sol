import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { QueryStockDto, QueryStockMovementDto, StockAdjustmentDto, StockTransferDto } from './dto';
import { InventoryService } from './inventory.service';

@ApiTags('ERP - Stock & Inventory Ledger')
@ApiBearerAuth()
@RequireFeature(FEATURE.INVENTORY)
@Controller('api/v1/inventory')
export class StockController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get('stock')
  @ApiOperation({ summary: 'List current stock balances across warehouses' })
  @RequirePermission('inventory.stock.read')
  async listStockItems(@CompanyId() companyId: string, @Query() query: QueryStockDto) {
    return this.inventoryService.listStockItems(companyId, query);
  }

  @Get('stock/movements')
  @ApiOperation({ summary: 'Audit trail of all inventory movements' })
  @RequirePermission('inventory.stock.read')
  async listStockMovements(@CompanyId() companyId: string, @Query() query: QueryStockMovementDto) {
    return this.inventoryService.listStockMovements(companyId, query);
  }

  @Post('adjustments')
  @ApiOperation({ summary: 'Record physical stock count adjustment' })
  @RequirePermission('inventory.stock.adjust')
  async adjustStock(
    @CompanyId() companyId: string,
    @Body() dto: StockAdjustmentDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.inventoryService.adjustStock(companyId, dto, actor);
  }

  @Post('transfers')
  @ApiOperation({ summary: 'Transfer stock between warehouses' })
  @RequirePermission('inventory.stock.transfer')
  async transferStock(
    @CompanyId() companyId: string,
    @Body() dto: StockTransferDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.inventoryService.transferStock(companyId, dto, actor);
  }
}
