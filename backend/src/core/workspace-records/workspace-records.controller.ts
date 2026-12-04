import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { CompanyContextService } from '@/core/company';
import { WorkspaceRecordsService } from './workspace-records.service';
import { CreateWorkspaceRecordDto, UpdateWorkspaceRecordDto } from './workspace-records.dto';

interface RequestWithUser extends Request {
  user?: {
    id?: string;
    userId?: string;
    companyId?: string;
  };
}

@ApiTags('Workspace Records')
@Controller('api/v1/workspace-records')
export class WorkspaceRecordsController {
  constructor(
    private readonly service: WorkspaceRecordsService,
    private readonly companyContext: CompanyContextService,
  ) {}

  private resolveContext(req: RequestWithUser) {
    const companyId = req.user?.companyId || this.companyContext.getCompanyId() || '';
    const userId = req.user?.id || req.user?.userId;
    return { companyId, userId };
  }

  @Get(':moduleKey')
  list(
    @Param('moduleKey') moduleKey: string,
    @Query('search') search: string | undefined,
    @Query('status') status: string | undefined,
    @Req() req: RequestWithUser,
  ) {
    const { companyId } = this.resolveContext(req);
    return this.service.list(companyId, moduleKey, search, status);
  }

  @Post(':moduleKey')
  create(
    @Param('moduleKey') moduleKey: string,
    @Body() dto: CreateWorkspaceRecordDto,
    @Req() req: RequestWithUser,
  ) {
    const { companyId, userId } = this.resolveContext(req);
    return this.service.create(companyId, moduleKey, dto, userId);
  }

  @Patch(':moduleKey/:id')
  update(
    @Param('moduleKey') moduleKey: string,
    @Param('id') id: string,
    @Body() dto: UpdateWorkspaceRecordDto,
    @Req() req: RequestWithUser,
  ) {
    const { companyId, userId } = this.resolveContext(req);
    return this.service.update(companyId, moduleKey, id, dto, userId);
  }

  @Delete(':moduleKey/:id')
  remove(
    @Param('moduleKey') moduleKey: string,
    @Param('id') id: string,
    @Req() req: RequestWithUser,
  ) {
    const { companyId, userId } = this.resolveContext(req);
    return this.service.remove(companyId, moduleKey, id, userId);
  }
}
