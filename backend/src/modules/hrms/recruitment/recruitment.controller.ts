import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  Public,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import {
  CreateApplicationDto,
  CreateJobDto,
  CreateScorecardDto,
  PublicApplyDto,
  QueryApplicationDto,
  QueryJobDto,
  UpdateStageDto,
} from './dto';
import { RecruitmentService } from './recruitment.service';

@ApiTags('HRMS - Recruitment & ATS')
@ApiBearerAuth()
@RequireFeature(FEATURE.HR_EMPLOYEE)
@Controller('api/v1/hrms/recruitment')
export class RecruitmentController {
  constructor(private readonly service: RecruitmentService) {}

  // --- Jobs ---
  @Post('jobs')
  @ApiOperation({ summary: 'Create job requisition' })
  @RequirePermission('hrms.recruitment.manage')
  async createJob(
    @CompanyId() companyId: string,
    @Body() dto: CreateJobDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.service.createJob(companyId, dto, actor);
  }

  @Get('jobs')
  @ApiOperation({ summary: 'List job requisitions' })
  @RequirePermission('hrms.recruitment.read')
  async listJobs(@CompanyId() companyId: string, @Query() query: QueryJobDto) {
    return this.service.listJobs(companyId, query);
  }

  @Get('jobs/:id')
  @ApiOperation({ summary: 'Get job requisition with magic links' })
  @RequirePermission('hrms.recruitment.read')
  async getJobById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.service.getJobById(companyId, id);
  }

  // --- Applications ---
  @Post('applications')
  @ApiOperation({ summary: 'Submit job candidate application' })
  @RequirePermission('hrms.recruitment.manage')
  async createApplication(@CompanyId() companyId: string, @Body() dto: CreateApplicationDto) {
    return this.service.createApplication(companyId, dto);
  }

  @Get('applications')
  @ApiOperation({ summary: 'List candidate applications in ATS pipeline' })
  @RequirePermission('hrms.recruitment.read')
  async listApplications(@CompanyId() companyId: string, @Query() query: QueryApplicationDto) {
    return this.service.listApplications(companyId, query);
  }

  @Patch('applications/:id/stage')
  @ApiOperation({ summary: 'Advance candidate hiring pipeline stage' })
  @RequirePermission('hrms.recruitment.manage')
  async updateStage(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: UpdateStageDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.service.updateStage(companyId, id, dto, actor);
  }

  @Post('applications/:id/scorecards')
  @ApiOperation({ summary: 'Record interview evaluation scorecard' })
  @RequirePermission('hrms.recruitment.manage')
  async addScorecard(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: CreateScorecardDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.service.addScorecard(companyId, id, dto, actor);
  }

  // --- Public Careers Portal Endpoints (Public Access / No Auth Required) ---
  @Get('public/jobs')
  @Public()
  @ApiOperation({ summary: 'Publicly list all published career openings' })
  async listPublicJobs() {
    return this.service.listPublicJobs();
  }

  @Get('public/jobs/:id')
  @Public()
  @ApiOperation({ summary: 'Publicly get published job posting details' })
  async getPublicJobById(@Param('id') id: string) {
    return this.service.getPublicJobById(id);
  }

  @Post('public/jobs/:id/apply')
  @Public()
  @ApiOperation({ summary: 'Publicly submit candidate application with magic link attribution' })
  async submitPublicApplication(@Param('id') id: string, @Body() dto: PublicApplyDto) {
    return this.service.submitPublicApplication(id, dto);
  }
}
