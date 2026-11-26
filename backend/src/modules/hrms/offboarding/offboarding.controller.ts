import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { CreateExitDto, QueryExitDto, UpdateClearanceDto } from './dto';
import { OffboardingService } from './offboarding.service';

@ApiTags('HRMS - Offboarding & Alumni')
@ApiBearerAuth()
@RequireFeature(FEATURE.HR_EMPLOYEE)
@Controller('api/v1/hrms/offboarding')
export class OffboardingController {
  constructor(private readonly service: OffboardingService) {}

  @Post('exits')
  @ApiOperation({ summary: 'Initiate employee exit and notice period' })
  @RequirePermission('hrms.employees.update')
  async createExit(
    @CompanyId() companyId: string,
    @Body() dto: CreateExitDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.service.createExit(companyId, dto, actor);
  }

  @Get('exits')
  @ApiOperation({ summary: 'List employees currently in exit clearance workflow' })
  @RequirePermission('hrms.employees.read')
  async listExits(@CompanyId() companyId: string, @Query() query: QueryExitDto) {
    return this.service.listExits(companyId, query);
  }

  @Patch('exits/:id/clearance')
  @ApiOperation({ summary: 'Update 4-department clearance checklist (IT, Finance, Manager, HR)' })
  @RequirePermission('hrms.employees.update')
  async updateClearance(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: UpdateClearanceDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.service.updateClearance(companyId, id, dto, actor);
  }

  @Post('exits/:id/finalize')
  @ApiOperation({
    summary: 'Finalize separation, issue relieving status, and create Alumni record',
  })
  @RequirePermission('hrms.employees.update')
  async finalizeExit(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.service.finalizeExit(companyId, id, actor);
  }

  @Get('alumni')
  @ApiOperation({ summary: 'Search enterprise corporate alumni directory' })
  @RequirePermission('hrms.employees.read')
  async listAlumni(@CompanyId() companyId: string) {
    return this.service.listAlumni(companyId);
  }
}
