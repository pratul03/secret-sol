import { Controller, Get, Patch, Post, Body, UseGuards, Req } from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard, PermissionGuard } from '@/core/rbac';
import { RequirePermission } from '@/core/common/decorators/require-permission.decorator';
import { CompanyContextService } from './company-context.service';
import { CompanyService } from './company.service';
import { UpdateCompanyDto, CreateBranchDto } from './dto';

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
    const companyId = this.companyContext.getCompanyId() || req.user?.companyId || '';
    return this.companyService.getCompanyProfile(companyId);
  }

  @Patch()
  @RequirePermission('core.company.update')
  async updateProfile(@Body() dto: UpdateCompanyDto, @Req() req: RequestWithUser) {
    const companyId = this.companyContext.getCompanyId() || req.user?.companyId || '';
    return this.companyService.updateCompanyProfile(companyId, dto);
  }

  @Get('branches')
  @RequirePermission('core.company.read')
  async listBranches(@Req() req: RequestWithUser) {
    const companyId = this.companyContext.getCompanyId() || req.user?.companyId || '';
    return this.companyService.listBranches(companyId);
  }

  @Post('branches')
  @RequirePermission('core.company.update')
  async createBranch(@Body() dto: CreateBranchDto, @Req() req: RequestWithUser) {
    const companyId = this.companyContext.getCompanyId() || req.user?.companyId || '';
    return this.companyService.createBranch(companyId, dto);
  }
}
