import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { DealsService } from './deals.service';
import { CreateDealDto, QueryDealDto, UpdateDealDto, UpdateDealStageDto } from './dto';

@ApiTags('CRM - Deals & Pipeline')
@ApiBearerAuth()
@RequireFeature(FEATURE.CRM_DEALS)
@Controller('api/v1/crm/deals')
export class DealsController {
  constructor(private readonly dealsService: DealsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new deal opportunity' })
  @RequirePermission('crm.deals.create')
  async createDeal(
    @CompanyId() companyId: string,
    @Body() dto: CreateDealDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.dealsService.createDeal(companyId, dto, actor);
  }

  @Get()
  @ApiOperation({ summary: 'List deals with stage filtering and pagination' })
  @RequirePermission('crm.deals.read')
  async listDeals(@CompanyId() companyId: string, @Query() query: QueryDealDto) {
    return this.dealsService.listDeals(companyId, query);
  }

  @Get('pipeline-summary')
  @ApiOperation({ summary: 'Get total deal value and counts per pipeline stage' })
  @RequirePermission('crm.deals.read')
  async getPipelineSummary(@CompanyId() companyId: string) {
    return this.dealsService.getPipelineSummary(companyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get deal opportunity details by ID' })
  @RequirePermission('crm.deals.read')
  async getDealById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.dealsService.getDealById(companyId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update deal information' })
  @RequirePermission('crm.deals.update')
  async updateDeal(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: UpdateDealDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.dealsService.updateDeal(companyId, id, dto, actor);
  }

  @Patch(':id/stage')
  @ApiOperation({ summary: 'Move deal to a different pipeline stage' })
  @RequirePermission('crm.deals.update')
  async updateStage(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: UpdateDealStageDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.dealsService.updateStage(companyId, id, dto, actor);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a deal' })
  @RequirePermission('crm.deals.delete')
  async deleteDeal(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.dealsService.deleteDeal(companyId, id, actor);
  }
}
