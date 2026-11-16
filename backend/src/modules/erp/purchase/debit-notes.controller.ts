import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { CreateDebitNoteDto, QueryDebitNoteDto } from './dto';
import { PurchaseService } from './purchase.service';

@ApiTags('ERP - Debit Notes')
@ApiBearerAuth()
@RequireFeature(FEATURE.PURCHASE)
@Controller('api/v1/purchase/debit-notes')
export class DebitNotesController {
  constructor(private readonly purchaseService: PurchaseService) {}

  @Post()
  @ApiOperation({ summary: 'Create a Debit Note against a vendor bill' })
  @RequirePermission('purchase.debit_notes.create')
  async createDebitNote(
    @CompanyId() companyId: string,
    @Body() dto: CreateDebitNoteDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.purchaseService.createDebitNote(companyId, dto, actor);
  }

  @Get()
  @ApiOperation({ summary: 'List debit notes with pagination' })
  @RequirePermission('purchase.debit_notes.read')
  async listDebitNotes(@CompanyId() companyId: string, @Query() query: QueryDebitNoteDto) {
    return this.purchaseService.listDebitNotes(companyId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get debit note details by ID' })
  @RequirePermission('purchase.debit_notes.read')
  async getDebitNoteById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.purchaseService.getDebitNoteById(companyId, id);
  }
}
