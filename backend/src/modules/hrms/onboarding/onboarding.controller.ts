import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { CreateCandidateDto, QueryCandidateDto } from './dto';
import { OnboardingService } from './onboarding.service';

@ApiTags('HRMS - Candidate Onboarding')
@ApiBearerAuth()
@RequireFeature(FEATURE.HR_EMPLOYEE)
@Controller('api/v1/hrms/onboarding')
export class OnboardingController {
  constructor(private readonly service: OnboardingService) {}

  @Post('candidates')
  @ApiOperation({ summary: 'Create onboarding candidate record' })
  @RequirePermission('hrms.employees.create')
  async createCandidate(
    @CompanyId() companyId: string,
    @Body() dto: CreateCandidateDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.service.createCandidate(companyId, dto, actor);
  }

  @Get('candidates')
  @ApiOperation({ summary: 'List candidates in onboarding pipeline' })
  @RequirePermission('hrms.employees.read')
  async listCandidates(@CompanyId() companyId: string, @Query() query: QueryCandidateDto) {
    return this.service.listCandidates(companyId, query);
  }

  @Get('candidates/:id')
  @ApiOperation({ summary: 'Get candidate onboarding record by ID' })
  @RequirePermission('hrms.employees.read')
  async getCandidateById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.service.getCandidateById(companyId, id);
  }

  @Post('candidates/:id/verify-docs')
  @ApiOperation({ summary: 'Verify candidate KYC and academic documents' })
  @RequirePermission('hrms.employees.update')
  async verifyDocs(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.service.verifyDocs(companyId, id, actor);
  }

  @Post('candidates/:id/sign-offer')
  @ApiOperation({ summary: 'Digital capture of candidate signed offer letter' })
  @RequirePermission('hrms.employees.update')
  async signOffer(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.service.signOffer(companyId, id);
  }

  @Post('candidates/:id/convert-to-employee')
  @ApiOperation({ summary: 'Convert onboarded candidate into Active Employee' })
  @RequirePermission('hrms.employees.create')
  async convertToEmployee(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.service.convertToEmployee(companyId, id, actor);
  }
}
