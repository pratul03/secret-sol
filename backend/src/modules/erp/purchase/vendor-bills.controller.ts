import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { CreateVendorBillDto, QueryVendorBillDto } from './dto';
import { PurchaseService } from './purchase.service';

@ApiTags('ERP - Vendor Bills')
@ApiBearerAuth()
@RequireFeature(FEATURE.PURCHASE)
@Controller('api/v1/purchase/bills')
export class VendorBillsController {
  constructor(private readonly purchaseService: PurchaseService) {}

  @Post()
  @ApiOperation({ summary: 'Record vendor invoice / bill' })
  @RequirePermission('purchase.bills.create')
  async createVendorBill(
    @CompanyId() companyId: string,
    @Body() dto: CreateVendorBillDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.purchaseService.createVendorBill(companyId, dto, actor);
  }

  @Get()
  @ApiOperation({ summary: 'List vendor bills with filtering and pagination' })
  @RequirePermission('purchase.bills.read')
  async listVendorBills(@CompanyId() companyId: string, @Query() query: QueryVendorBillDto) {
    return this.purchaseService.listVendorBills(companyId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get Vendor Bill details by ID' })
  @RequirePermission('purchase.bills.read')
  async getVendorBillById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.purchaseService.getVendorBillById(companyId, id);
  }

  @Post(':id/approve')
  @ApiOperation({ summary: 'Approve vendor bill for payment disbursement' })
  @RequirePermission('purchase.bills.update')
  async approveVendorBill(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.purchaseService.approveVendorBill(companyId, id, actor);
  }
}
