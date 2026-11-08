import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AuditRepository } from './audit.repository';
import { JwtAuthGuard, PermissionGuard } from '@/core/rbac/guards';
import { RequirePermission } from '@/core/common/decorators/require-permission.decorator';
import { CompanyId } from '@/core/common/decorators/company-id.decorator';

@ApiTags('Audit')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionGuard)
@Controller('api/v1/audit')
export class AuditController {
  constructor(private readonly auditRepo: AuditRepository) {}

  @Get()
  @ApiOperation({ summary: 'Query audit logs' })
  @RequirePermission('core.audit.read')
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'entity', required: false, type: String })
  @ApiQuery({ name: 'entityId', required: false, type: String })
  @ApiQuery({ name: 'actorId', required: false, type: String })
  @ApiQuery({ name: 'action', required: false, type: String })
  async getAuditLogs(
    @CompanyId() companyId: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('entity') entity?: string,
    @Query('entityId') entityId?: string,
    @Query('actorId') actorId?: string,
    @Query('action') action?: string,
  ) {
    return this.auditRepo.findAll(companyId, {
      page: page ? parseInt(page, 10) : 1,
      pageSize: pageSize ? parseInt(pageSize, 10) : 20,
      entity,
      entityId,
      actorId,
      action,
    });
  }
}
