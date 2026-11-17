import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { CreateCreditNoteDto, QueryCreditNoteDto } from './dto';
import { SalesService } from './sales.service';

@ApiTags('ERP - Credit Notes')
@ApiBearerAuth()
@RequireFeature(FEATURE.SALES)
@Controller('api/v1/sales/credit-notes')
export class CreditNotesController {
  constructor(private readonly salesService: SalesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a Credit Note against an invoice' })
  @RequirePermission('sales.credit_notes.create')
  async createCreditNote(
    @CompanyId() companyId: string,
    @Body() dto: CreateCreditNoteDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.salesService.createCreditNote(companyId, dto, actor);
  }

  @Get()
  @ApiOperation({ summary: 'List credit notes with pagination' })
  @RequirePermission('sales.credit_notes.read')
  async listCreditNotes(@CompanyId() companyId: string, @Query() query: QueryCreditNoteDto) {
    return this.salesService.listCreditNotes(companyId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get credit note details by ID' })
  @RequirePermission('sales.credit_notes.read')
  async getCreditNoteById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.salesService.getCreditNoteById(companyId, id);
  }
}
