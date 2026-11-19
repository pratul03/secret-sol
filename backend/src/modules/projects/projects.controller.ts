import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard, PermissionGuard, FeatureGuard } from '@/core/rbac';
import { RequireFeature } from '@/core/common/decorators/require-feature.decorator';
import { RequirePermission } from '@/core/common/decorators/require-permission.decorator';
import { FEATURE } from '@/core/common/constants/feature.constants';
import { CompanyContextService } from '@/core/company/company-context.service';
import { ProjectsService } from './projects.service';
import {
  CreateProjectDto,
  UpdateProjectDto,
  CreateTaskDto,
  UpdateTaskDto,
  CreateMilestoneDto,
  CreateTimesheetDto,
} from './dto';

interface RequestWithUser extends Request {
  user?: {
    id?: string;
    userId?: string;
    companyId?: string;
  };
}

@Controller('api/v1/projects')
@UseGuards(JwtAuthGuard, PermissionGuard, FeatureGuard)
@RequireFeature(FEATURE.PROJECTS)
export class ProjectsController {
  constructor(
    private readonly projectsService: ProjectsService,
    private readonly companyContext: CompanyContextService,
  ) {}

  @Post()
  @RequirePermission('projects.project.create')
  async createProject(@Body() dto: CreateProjectDto, @Req() req: RequestWithUser) {
    const companyId = this.companyContext.getCompanyId() || req.user?.companyId || '';
    const userId = this.companyContext.getUserId() || req.user?.id || req.user?.userId || '';
    return this.projectsService.createProject(companyId, userId, dto);
  }

  @Get()
  @RequirePermission('projects.project.read')
  async findAll(@Query('status') status: string, @Req() req: RequestWithUser) {
    const companyId = this.companyContext.getCompanyId() || req.user?.companyId || '';
    return this.projectsService.findAllProjects(companyId, status);
  }

  @Get(':id')
  @RequirePermission('projects.project.read')
  async findOne(@Param('id') id: string, @Req() req: RequestWithUser) {
    const companyId = this.companyContext.getCompanyId() || req.user?.companyId || '';
    return this.projectsService.findProjectById(companyId, id);
  }

  @Patch(':id')
  @RequirePermission('projects.project.update')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
    @Req() req: RequestWithUser,
  ) {
    const companyId = this.companyContext.getCompanyId() || req.user?.companyId || '';
    const userId = this.companyContext.getUserId() || req.user?.id || req.user?.userId || '';
    return this.projectsService.updateProject(companyId, userId, id, dto);
  }

  @Post(':id/tasks')
  @RequirePermission('projects.task.create')
  async createTask(
    @Param('id') id: string,
    @Body() dto: CreateTaskDto,
    @Req() req: RequestWithUser,
  ) {
    const companyId = this.companyContext.getCompanyId() || req.user?.companyId || '';
    const userId = this.companyContext.getUserId() || req.user?.id || req.user?.userId || '';
    return this.projectsService.createTask(companyId, userId, id, dto);
  }

  @Patch(':id/tasks/:taskId')
  @RequirePermission('projects.task.update')
  async updateTask(
    @Param('id') id: string,
    @Param('taskId') taskId: string,
    @Body() dto: UpdateTaskDto,
    @Req() req: RequestWithUser,
  ) {
    const companyId = this.companyContext.getCompanyId() || req.user?.companyId || '';
    const userId = this.companyContext.getUserId() || req.user?.id || req.user?.userId || '';
    return this.projectsService.updateTask(companyId, userId, id, taskId, dto);
  }

  @Post(':id/milestones')
  @RequirePermission('projects.milestone.create')
  async createMilestone(
    @Param('id') id: string,
    @Body() dto: CreateMilestoneDto,
    @Req() req: RequestWithUser,
  ) {
    const companyId = this.companyContext.getCompanyId() || req.user?.companyId || '';
    const userId = this.companyContext.getUserId() || req.user?.id || req.user?.userId || '';
    return this.projectsService.createMilestone(companyId, userId, id, dto);
  }

  @Patch(':id/milestones/:milestoneId')
  @RequirePermission('projects.milestone.update')
  async updateMilestone(
    @Param('id') id: string,
    @Param('milestoneId') milestoneId: string,
    @Body() body: { isReached?: boolean; title?: string },
    @Req() req: RequestWithUser,
  ) {
    const companyId = this.companyContext.getCompanyId() || req.user?.companyId || '';
    const userId = this.companyContext.getUserId() || req.user?.id || req.user?.userId || '';
    return this.projectsService.updateMilestone(companyId, userId, id, milestoneId, body);
  }

  @Post(':id/timesheets')
  @RequirePermission('projects.timesheet.create')
  async createTimesheet(
    @Param('id') id: string,
    @Body() dto: CreateTimesheetDto,
    @Req() req: RequestWithUser,
  ) {
    const companyId = this.companyContext.getCompanyId() || req.user?.companyId || '';
    const userId = this.companyContext.getUserId() || req.user?.id || req.user?.userId || '';
    return this.projectsService.createTimesheet(companyId, userId, id, dto);
  }

  @Get(':id/timesheets')
  @RequirePermission('projects.timesheet.read')
  async findTimesheets(@Param('id') id: string, @Req() req: RequestWithUser) {
    const companyId = this.companyContext.getCompanyId() || req.user?.companyId || '';
    return this.projectsService.findTimesheets(companyId, id);
  }

  @Get(':id/profitability')
  @RequirePermission('projects.project.read')
  async getProfitability(@Param('id') id: string, @Req() req: RequestWithUser) {
    const companyId = this.companyContext.getCompanyId() || req.user?.companyId || '';
    return this.projectsService.getProfitability(companyId, id);
  }
}
