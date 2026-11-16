import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { CreateGoodsReceiptDto, QueryGoodsReceiptDto } from './dto';
import { PurchaseService } from './purchase.service';

@ApiTags('ERP - Goods Receipt Notes (GRN)')
@ApiBearerAuth()
@RequireFeature(FEATURE.PURCHASE)
@Controller('api/v1/purchase/grn')
export class GoodsReceiptController {
  constructor(private readonly purchaseService: PurchaseService) {}

  @Post()
  @ApiOperation({ summary: 'Create a GRN and receive inventory items into warehouse' })
  @RequirePermission('purchase.grn.create')
  async createGoodsReceipt(
    @CompanyId() companyId: string,
    @Body() dto: CreateGoodsReceiptDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.purchaseService.createGoodsReceipt(companyId, dto, actor);
  }

  @Get()
  @ApiOperation({ summary: 'List goods receipt notes with pagination' })
  @RequirePermission('purchase.grn.read')
  async listGoodsReceipts(@CompanyId() companyId: string, @Query() query: QueryGoodsReceiptDto) {
    return this.purchaseService.listGoodsReceipts(companyId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get Goods Receipt Note details by ID' })
  @RequirePermission('purchase.grn.read')
  async getGoodsReceiptById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.purchaseService.getGoodsReceiptById(companyId, id);
  }
}
