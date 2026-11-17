import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { CreateQuotationDto, QueryQuotationDto } from './dto';
import { SalesService } from './sales.service';

@ApiTags('ERP - Quotations')
@ApiBearerAuth()
@RequireFeature(FEATURE.SALES)
@Controller('api/v1/sales/quotations')
export class QuotationsController {
  constructor(private readonly salesService: SalesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new quotation' })
  @RequirePermission('sales.quotations.create')
  async createQuotation(
    @CompanyId() companyId: string,
    @Body() dto: CreateQuotationDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.salesService.createQuotation(companyId, dto, actor);
  }

  @Get()
  @ApiOperation({ summary: 'List quotations with filtering and pagination' })
  @RequirePermission('sales.quotations.read')
  async listQuotations(@CompanyId() companyId: string, @Query() query: QueryQuotationDto) {
    return this.salesService.listQuotations(companyId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get quotation details by ID' })
  @RequirePermission('sales.quotations.read')
  async getQuotationById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.salesService.getQuotationById(companyId, id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update quotation status (SENT, ACCEPTED, REJECTED)' })
  @RequirePermission('sales.quotations.update')
  async updateStatus(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body('status') status: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.salesService.updateQuotationStatus(companyId, id, status, actor);
  }

  @Post(':id/convert-to-order')
  @ApiOperation({ summary: 'Convert an accepted quotation into a Sales Order' })
  @RequirePermission('sales.orders.create')
  async convertToOrder(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.salesService.convertQuotationToOrder(companyId, id, actor);
  }
}
