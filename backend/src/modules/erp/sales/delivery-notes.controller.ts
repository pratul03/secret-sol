import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { CreateDeliveryNoteDto, QueryDeliveryNoteDto } from './dto';
import { SalesService } from './sales.service';

@ApiTags('ERP - Delivery Notes')
@ApiBearerAuth()
@RequireFeature(FEATURE.SALES)
@Controller('api/v1/sales/deliveries')
export class DeliveryNotesController {
  constructor(private readonly salesService: SalesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new Delivery Note / Challan' })
  @RequirePermission('sales.deliveries.create')
  async createDeliveryNote(
    @CompanyId() companyId: string,
    @Body() dto: CreateDeliveryNoteDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.salesService.createDeliveryNote(companyId, dto, actor);
  }

  @Get()
  @ApiOperation({ summary: 'List delivery notes with pagination' })
  @RequirePermission('sales.deliveries.read')
  async listDeliveryNotes(@CompanyId() companyId: string, @Query() query: QueryDeliveryNoteDto) {
    return this.salesService.listDeliveryNotes(companyId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get delivery note details by ID' })
  @RequirePermission('sales.deliveries.read')
  async getDeliveryNoteById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.salesService.getDeliveryNoteById(companyId, id);
  }

  @Post(':id/dispatch')
  @ApiOperation({ summary: 'Dispatch delivery note and trigger inventory stock issue' })
  @RequirePermission('sales.deliveries.dispatch')
  async dispatchDeliveryNote(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.salesService.dispatchDeliveryNote(companyId, id, actor);
  }
}
