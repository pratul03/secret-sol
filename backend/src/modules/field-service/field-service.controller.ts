import { Body, Controller, Get, Param, Patch, Post, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { RequireFeature } from '@/core/common/decorators/require-feature.decorator';
import { FEATURE } from '@/core/common/constants/feature.constants';
import { CompanyContextService } from '@/core/company';
import {
  CreateWorkspaceRecordDto,
  UpdateWorkspaceRecordDto,
} from '@/core/workspace-records/workspace-records.dto';
import { FieldServiceService } from './field-service.service';

interface RequestWithUser extends Request {
  user?: {
    id?: string;
    userId?: string;
    companyId?: string;
  };
}

@ApiTags('Field Service')
@Controller('api/v1/field-service')
@RequireFeature(FEATURE.FIELD_SERVICE)
export class FieldServiceController {
  constructor(
    private readonly fieldService: FieldServiceService,
    private readonly companyContext: CompanyContextService,
  ) {}

  private resolveContext(req: RequestWithUser) {
    const companyId = req.user?.companyId || this.companyContext.getCompanyId() || '';
    const userId = req.user?.id || req.user?.userId;
    return { companyId, userId };
  }

  @Get('work-orders')
  listWorkOrders(@Req() req: RequestWithUser) {
    const { companyId } = this.resolveContext(req);
    return this.fieldService.listWorkOrders(companyId);
  }

  @Post('work-orders')
  createWorkOrder(@Body() dto: CreateWorkspaceRecordDto, @Req() req: RequestWithUser) {
    const { companyId, userId } = this.resolveContext(req);
    return this.fieldService.createWorkOrder(companyId, dto, userId);
  }

  @Patch('work-orders/:id')
  updateWorkOrder(
    @Param('id') id: string,
    @Body() dto: UpdateWorkspaceRecordDto,
    @Req() req: RequestWithUser,
  ) {
    const { companyId, userId } = this.resolveContext(req);
    return this.fieldService.updateWorkOrder(companyId, id, dto, userId);
  }

  @Get('sla')
  getSlaSummary(@Req() req: RequestWithUser) {
    const { companyId } = this.resolveContext(req);
    return this.fieldService.getSlaSummary(companyId);
  }
}
