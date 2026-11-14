import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { ConvertLeadDto, CreateLeadDto, QueryLeadDto, UpdateLeadDto } from './dto';
import { LeadsService } from './leads.service';

@ApiTags('CRM - Leads')
@ApiBearerAuth()
@RequireFeature(FEATURE.CRM_LEADS)
@Controller('api/v1/crm/leads')
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new sales lead' })
  @RequirePermission('crm.leads.create')
  async createLead(
    @CompanyId() companyId: string,
    @Body() dto: CreateLeadDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.leadsService.createLead(companyId, dto, actor);
  }

  @Get()
  @ApiOperation({ summary: 'List leads with filtering and pagination' })
  @RequirePermission('crm.leads.read')
  async listLeads(@CompanyId() companyId: string, @Query() query: QueryLeadDto) {
    return this.leadsService.listLeads(companyId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get lead details by ID' })
  @RequirePermission('crm.leads.read')
  async getLeadById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.leadsService.getLeadById(companyId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update lead details, score or status' })
  @RequirePermission('crm.leads.update')
  async updateLead(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: UpdateLeadDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.leadsService.updateLead(companyId, id, dto, actor);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a lead' })
  @RequirePermission('crm.leads.delete')
  async deleteLead(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.leadsService.deleteLead(companyId, id, actor);
  }

  @Post(':id/convert')
  @ApiOperation({ summary: 'Convert qualified lead to customer party, contact & deal' })
  @RequirePermission('crm.leads.convert')
  async convertLead(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: ConvertLeadDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.leadsService.convertLead(companyId, id, dto, actor);
  }
}
