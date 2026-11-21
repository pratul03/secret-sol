import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RbacService } from './rbac.service';
import { JwtAuthGuard, PermissionGuard } from './guards';
import { RequirePermission } from '@/core/common/decorators/require-permission.decorator';
import { CompanyId } from '@/core/common/decorators/company-id.decorator';
import { CurrentUser } from '@/core/common/decorators/current-user.decorator';
import { CreateRoleDto, UpdateRoleDto, AssignPermissionDto, AssignRoleUserDto } from './dto';

@ApiTags('RBAC')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionGuard)
@Controller('api/v1/rbac')
export class RbacController {
  constructor(private readonly rbacService: RbacService) {}

  @Get('roles')
  @ApiOperation({ summary: 'List all roles in company' })
  @RequirePermission('core.roles.read')
  async getRoles(@CompanyId() companyId: string) {
    return this.rbacService.getRoles(companyId);
  }

  @Get('permissions')
  @ApiOperation({ summary: 'List all system permissions' })
  @RequirePermission('core.roles.read')
  async getPermissions(@CompanyId() companyId: string) {
    return this.rbacService.getAllPermissions(companyId);
  }

  @Get('roles/:id')
  @ApiOperation({ summary: 'Get role details by ID' })
  @RequirePermission('core.roles.read')
  async getRoleById(@CompanyId() companyId: string, @Param('id') id: string) {
    const role = await this.rbacService.getRoleById(id, companyId);
    if (!role) {
      throw new NotFoundException(`Role with ID ${id} not found`);
    }
    return role;
  }

  @Post('roles')
  @ApiOperation({ summary: 'Create a new custom role' })
  @RequirePermission('core.roles.create')
  async createRole(
    @CompanyId() companyId: string,
    @CurrentUser() user: any,
    @Body() dto: CreateRoleDto,
  ) {
    const userId = typeof user === 'string' ? user : user?.id || user?.userId || null;
    return this.rbacService.createRole({
      companyId,
      name: dto.name,
      description: dto.description,
      createdBy: userId,
    });
  }

  @Patch('roles/:id')
  @ApiOperation({ summary: 'Update a role' })
  @RequirePermission('core.roles.update')
  async updateRole(
    @CompanyId() companyId: string,
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() dto: UpdateRoleDto,
  ) {
    const userId = typeof user === 'string' ? user : user?.id || user?.userId || null;
    return this.rbacService.updateRole(id, companyId, {
      ...dto,
      updatedBy: userId,
    });
  }

  @Delete('roles/:id')
  @ApiOperation({ summary: 'Delete a role' })
  @RequirePermission('core.roles.delete')
  async deleteRole(
    @CompanyId() companyId: string,
    @CurrentUser() user: any,
    @Param('id') id: string,
  ) {
    const userId = typeof user === 'string' ? user : user?.id || user?.userId || null;
    await this.rbacService.deleteRole(id, companyId, userId);
    return { success: true, message: 'Role deleted' };
  }

  @Post('roles/:id/permissions')
  @ApiOperation({ summary: 'Assign permission to a role' })
  @RequirePermission('core.roles.update')
  async assignPermission(
    @CompanyId() companyId: string,
    @CurrentUser() user: any,
    @Param('id') roleId: string,
    @Body() dto: AssignPermissionDto,
  ) {
    const userId = typeof user === 'string' ? user : user?.id || user?.userId || null;
    return this.rbacService.assignPermission({
      companyId,
      roleId,
      permissionId: dto.permissionId,
      dataScope: dto.dataScope,
      createdBy: userId,
    });
  }

  @Delete('roles/:id/permissions/:permissionId')
  @ApiOperation({ summary: 'Remove permission from role' })
  @RequirePermission('core.roles.update')
  async removePermission(
    @CompanyId() companyId: string,
    @Param('id') roleId: string,
    @Param('permissionId') permissionId: string,
  ) {
    await this.rbacService.removePermission(companyId, roleId, permissionId);
    return { success: true, message: 'Permission removed' };
  }

  @Post('users/:userId/roles')
  @ApiOperation({ summary: 'Assign role to user' })
  @RequirePermission('core.users.update')
  async assignRoleToUser(
    @CompanyId() companyId: string,
    @CurrentUser() user: any,
    @Param('userId') targetUserId: string,
    @Body() dto: AssignRoleUserDto,
  ) {
    const currentUserId = typeof user === 'string' ? user : user?.id || user?.userId || null;
    await this.rbacService.assignRoleToUser(companyId, targetUserId, dto.roleId, currentUserId);
    return { success: true, message: 'Role assigned to user' };
  }

  @Delete('users/:userId/roles/:roleId')
  @ApiOperation({ summary: 'Remove role from user' })
  @RequirePermission('core.users.update')
  async removeRoleFromUser(
    @CompanyId() companyId: string,
    @Param('userId') targetUserId: string,
    @Param('roleId') roleId: string,
  ) {
    await this.rbacService.removeRoleFromUser(companyId, targetUserId, roleId);
    return { success: true, message: 'Role removed from user' };
  }
}
