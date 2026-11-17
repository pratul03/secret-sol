import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { CreateSalesInvoiceDto, QuerySalesInvoiceDto } from './dto';
import { SalesService } from './sales.service';

@ApiTags('ERP - Sales Invoices')
@ApiBearerAuth()
@RequireFeature(FEATURE.SALES)
@Controller('api/v1/sales/invoices')
export class SalesInvoicesController {
  constructor(private readonly salesService: SalesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a Sales Invoice' })
  @RequirePermission('sales.invoices.create')
  async createSalesInvoice(
    @CompanyId() companyId: string,
    @Body() dto: CreateSalesInvoiceDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.salesService.createSalesInvoice(companyId, dto, actor);
  }

  @Get()
  @ApiOperation({ summary: 'List sales invoices with filtering and pagination' })
  @RequirePermission('sales.invoices.read')
  async listSalesInvoices(@CompanyId() companyId: string, @Query() query: QuerySalesInvoiceDto) {
    return this.salesService.listSalesInvoices(companyId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get Sales Invoice details and status by ID' })
  @RequirePermission('sales.invoices.read')
  async getSalesInvoiceById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.salesService.getSalesInvoiceById(companyId, id);
  }

  @Post(':id/issue')
  @ApiOperation({ summary: 'Issue a draft sales invoice to customer' })
  @RequirePermission('sales.invoices.update')
  async issueSalesInvoice(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.salesService.issueSalesInvoice(companyId, id, actor);
  }
}
