import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import {
  CreateCycleDto,
  CreateReviewDto,
  QueryReviewDto,
  UpdateProbationDto,
  UpdateReviewDto,
} from './dto';
import { PerformanceService } from './performance.service';

@ApiTags('HRMS - Performance & Appraisals')
@ApiBearerAuth()
@RequireFeature(FEATURE.HR_EMPLOYEE)
@Controller('api/v1/hrms/performance')
export class PerformanceController {
  constructor(private readonly service: PerformanceService) {}

  // --- Cycles ---
  @Post('cycles')
  @ApiOperation({ summary: 'Create performance appraisal cycle' })
  @RequirePermission('hrms.performance.manage')
  async createCycle(
    @CompanyId() companyId: string,
    @Body() dto: CreateCycleDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.service.createCycle(companyId, dto, actor);
  }

  @Get('cycles')
  @ApiOperation({ summary: 'List performance appraisal cycles' })
  @RequirePermission('hrms.performance.read')
  async listCycles(@CompanyId() companyId: string) {
    return this.service.listCycles(companyId);
  }

  // --- Reviews ---
  @Post('reviews')
  @ApiOperation({ summary: 'Initiate staff performance review' })
  @RequirePermission('hrms.performance.manage')
  async createReview(@CompanyId() companyId: string, @Body() dto: CreateReviewDto) {
    return this.service.createReview(companyId, dto);
  }

  @Get('reviews')
  @ApiOperation({ summary: 'List performance reviews and appraisals' })
  @RequirePermission('hrms.performance.read')
  async listReviews(@CompanyId() companyId: string, @Query() query: QueryReviewDto) {
    return this.service.listReviews(companyId, query);
  }

  @Patch('reviews/:id')
  @ApiOperation({ summary: 'Update appraisal rating and manager feedback' })
  @RequirePermission('hrms.performance.manage')
  async updateReview(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: UpdateReviewDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.service.updateReview(companyId, id, dto, actor);
  }

  // --- Probation ---
  @Get('probation')
  @ApiOperation({ summary: 'List employees currently in probation review' })
  @RequirePermission('hrms.performance.read')
  async listProbations(@CompanyId() companyId: string) {
    return this.service.listProbations(companyId);
  }

  @Patch('probation/:id')
  @ApiOperation({ summary: 'Confirm, extend or update probation status' })
  @RequirePermission('hrms.performance.manage')
  async updateProbation(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: UpdateProbationDto,
  ) {
    return this.service.updateProbation(companyId, id, dto);
  }
}
