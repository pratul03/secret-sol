import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { ActivitiesService } from './activities.service';
import { CreateCrmActivityDto, QueryCrmActivityDto } from './dto';

@ApiTags('CRM - Activities & Interactions')
@ApiBearerAuth()
@RequireFeature(FEATURE.CRM_LEADS)
@Controller('api/v1/crm/activities')
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Post()
  @ApiOperation({ summary: 'Log a sales activity (call, email, meeting, note, task)' })
  @RequirePermission('crm.activities.create')
  async createActivity(
    @CompanyId() companyId: string,
    @Body() dto: CreateCrmActivityDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.activitiesService.createActivity(companyId, dto, actor);
  }

  @Get()
  @ApiOperation({ summary: 'List activities with pagination' })
  @RequirePermission('crm.activities.read')
  async listActivities(@CompanyId() companyId: string, @Query() query: QueryCrmActivityDto) {
    return this.activitiesService.listActivities(companyId, query);
  }

  @Patch(':id/complete')
  @ApiOperation({ summary: 'Mark an activity or task as completed' })
  @RequirePermission('crm.activities.update')
  async markCompleted(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.activitiesService.markCompleted(companyId, id);
  }
}
