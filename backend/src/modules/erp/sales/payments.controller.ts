import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { CreatePaymentReceiptDto, QueryPaymentReceiptDto } from './dto';
import { SalesService } from './sales.service';

@ApiTags('ERP - Payments & Receipts')
@ApiBearerAuth()
@RequireFeature(FEATURE.SALES)
@Controller('api/v1/sales/payments')
export class PaymentsController {
  constructor(private readonly salesService: SalesService) {}

  @Post()
  @ApiOperation({ summary: 'Record customer payment receipt' })
  @RequirePermission('sales.payments.create')
  async createPaymentReceipt(
    @CompanyId() companyId: string,
    @Body() dto: CreatePaymentReceiptDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.salesService.createPaymentReceipt(companyId, dto, actor);
  }

  @Get()
  @ApiOperation({ summary: 'List payment receipts with pagination' })
  @RequirePermission('sales.payments.read')
  async listPaymentReceipts(
    @CompanyId() companyId: string,
    @Query() query: QueryPaymentReceiptDto,
  ) {
    return this.salesService.listPaymentReceipts(companyId, query);
  }
}
