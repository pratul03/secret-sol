import { Controller, Get, Patch, Post, Body, UseGuards, Req } from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard, PermissionGuard } from '@/core/rbac';
import { RequirePermission } from '@/core/common/decorators/require-permission.decorator';
import { CompanyContextService } from './company-context.service';
import { CompanyService } from './company.service';
import { UpdateCompanyDto, CreateBranchDto, UpdateThemePreferencesDto, ToggleFeatureModuleDto } from './dto';

interface RequestWithUser extends Request {
  user?: {
    id?: string;
    userId?: string;
    companyId?: string;
  };
}

@Controller('api/v1/company')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class CompanyController {
  constructor(
    private readonly companyService: CompanyService,
    private readonly companyContext: CompanyContextService,
  ) {}

  @Get()
  @RequirePermission('core.company.read')
  async getProfile(@Req() req: RequestWithUser) {
    const companyId = req.user?.companyId || this.companyContext.getCompanyId() || '';
    return this.companyService.getCompanyProfile(companyId);
  }

  @Patch()
  @RequirePermission('core.company.update')
  async updateProfile(@Body() dto: UpdateCompanyDto, @Req() req: RequestWithUser) {
    const companyId = req.user?.companyId || this.companyContext.getCompanyId() || '';
    return this.companyService.updateCompanyProfile(companyId, dto);
  }

  @Get('branches')
  @RequirePermission('core.company.read')
  async listBranches(@Req() req: RequestWithUser) {
    const companyId = req.user?.companyId || this.companyContext.getCompanyId() || '';
    return this.companyService.listBranches(companyId);
  }

  @Post('branches')
  @RequirePermission('core.company.update')
  async createBranch(@Body() dto: CreateBranchDto, @Req() req: RequestWithUser) {
    const companyId = req.user?.companyId || this.companyContext.getCompanyId() || '';
    return this.companyService.createBranch(companyId, dto);
  }

  @Get('branding')
  async getBranding(@Req() req: RequestWithUser) {
    const companyId = req.user?.companyId || this.companyContext.getCompanyId() || '';
    return this.companyService.getBranding(companyId);
  }

  @Patch('preferences')
  @RequirePermission('core.company.update')
  async updatePreferences(@Body() dto: UpdateThemePreferencesDto, @Req() req: RequestWithUser) {
    const companyId = req.user?.companyId || this.companyContext.getCompanyId() || '';
    return this.companyService.updatePreferences(companyId, dto);
  }

  @Get('modules')
  @RequirePermission('core.company.read')
  async listModules(@Req() req: RequestWithUser) {
    const companyId = req.user?.companyId || this.companyContext.getCompanyId() || '';
    return this.companyService.listModules(companyId);
  }

  @Patch('modules')
  @RequirePermission('core.company.update')
  async toggleModule(@Body() dto: ToggleFeatureModuleDto, @Req() req: RequestWithUser) {
    const companyId = req.user?.companyId || this.companyContext.getCompanyId() || '';
    return this.companyService.toggleModule(companyId, dto);
  }
}
