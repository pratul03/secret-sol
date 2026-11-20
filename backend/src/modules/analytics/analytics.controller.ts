import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard, PermissionGuard, FeatureGuard } from '@/core/rbac';
import { RequireFeature } from '@/core/common/decorators/require-feature.decorator';
import { FEATURE } from '@/core/common/constants/feature.constants';
import { CompanyContextService } from '@/core/company/company-context.service';
import { AnalyticsService } from './analytics.service';

interface RequestWithUser extends Request {
  user?: {
    id?: string;
    userId?: string;
    companyId?: string;
  };
}

@Controller('api/v1/analytics')
@UseGuards(JwtAuthGuard, PermissionGuard, FeatureGuard)
@RequireFeature(FEATURE.ANALYTICS)
export class AnalyticsController {
  constructor(
    private readonly analyticsService: AnalyticsService,
    private readonly companyContext: CompanyContextService,
  ) {}

  @Get('overview')
  async getOverview(@Req() req: RequestWithUser) {
    const companyId = this.companyContext.getCompanyId() || req.user?.companyId || '';
    return this.analyticsService.getExecutiveOverview(companyId);
  }

  @Get('sales')
  async getSalesAnalytics(@Req() req: RequestWithUser) {
    const companyId = this.companyContext.getCompanyId() || req.user?.companyId || '';
    return this.analyticsService.getSalesAnalytics(companyId);
  }

  @Get('hrms')
  async getHrmsAnalytics(@Req() req: RequestWithUser) {
    const companyId = this.companyContext.getCompanyId() || req.user?.companyId || '';
    return this.analyticsService.getHrmsAnalytics(companyId);
  }

  @Get('inventory')
  async getInventoryAnalytics(@Req() req: RequestWithUser) {
    const companyId = this.companyContext.getCompanyId() || req.user?.companyId || '';
    return this.analyticsService.getInventoryAnalytics(companyId);
  }

  @Get('financial')
  async getFinancialAnalytics(@Req() req: RequestWithUser) {
    const companyId = this.companyContext.getCompanyId() || req.user?.companyId || '';
    return this.analyticsService.getFinancialAnalytics(companyId);
  }
}
