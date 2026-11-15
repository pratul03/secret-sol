import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CompanyId, CurrentUser, RequirePermission } from '@/core/common/decorators';
import { CreateTaxRateDto, UpdateTaxRateDto } from './dto';
import { PartiesService } from './parties.service';

@ApiTags('ERP - Taxes')
@ApiBearerAuth()
@Controller('api/v1/taxes')
export class TaxesController {
  constructor(private readonly partiesService: PartiesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a GST tax rate configuration' })
  @RequirePermission('taxes.create')
  async createTaxRate(
    @CompanyId() companyId: string,
    @Body() dto: CreateTaxRateDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.partiesService.createTaxRate(companyId, dto, actor);
  }

  @Get()
  @ApiOperation({ summary: 'List all tax rates configured for company' })
  @RequirePermission('taxes.read')
  async listTaxRates(@CompanyId() companyId: string) {
    return this.partiesService.listTaxRates(companyId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a tax rate' })
  @RequirePermission('taxes.update')
  async updateTaxRate(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: UpdateTaxRateDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.partiesService.updateTaxRate(companyId, id, dto, actor);
  }
}
