import { Injectable, Logger } from '@nestjs/common';
import { RbacRepository } from './rbac.repository';
import { UserPermissionPayload } from './permission-key.type';
import { RedisPluginService } from '@/core/plugins/redis/redis-plugin.service';

@Injectable()
export class RbacService {
  private readonly logger = new Logger(RbacService.name);
  private readonly CACHE_TTL_SECONDS = 300; // 5 minutes

  constructor(
    private readonly rbacRepo: RbacRepository,
    private readonly redisPlugin: RedisPluginService,
  ) {}

  private getCacheKey(userId: string, companyId: string): string {
    return `perms:${userId}:${companyId}`;
  }

  /**
   * Retrieves permissions for a user within a company.
   * If Redis plugin is enabled, checks cache first. Falls back to database.
   */
  async getUserPermissions(userId: string, companyId: string): Promise<UserPermissionPayload[]> {
    const cacheKey = this.getCacheKey(userId, companyId);

    if (this.redisPlugin.isAvailable()) {
      const cached = await this.redisPlugin.get(cacheKey);
      if (cached) {
        try {
          return JSON.parse(cached) as UserPermissionPayload[];
        } catch {
          // fallback to DB if cache parsing fails
        }
      }
    }

    const userRoles = await this.rbacRepo.getUserRolesWithPermissions(userId, companyId);
    const permissionsMap = new Map<string, UserPermissionPayload>();

    const isSuperAdmin = userRoles.some(
      (ur) => ur.role.name === 'SUPER_ADMIN' || ur.role.name === 'ADMIN',
    );
    if (isSuperAdmin) {
      permissionsMap.set('*', { key: '*', dataScope: 'COMPANY' });
    }

    for (const ur of userRoles) {
      for (const rp of ur.role.rolePermissions) {
        if (rp.permission && !permissionsMap.has(rp.permission.key)) {
          permissionsMap.set(rp.permission.key, {
            key: rp.permission.key,
            dataScope: rp.dataScope,
          });
        }
      }
    }

    const permissions = Array.from(permissionsMap.values());

    if (this.redisPlugin.isAvailable() && permissions.length > 0) {
      await this.redisPlugin.set(cacheKey, JSON.stringify(permissions), this.CACHE_TTL_SECONDS);
    }

    return permissions;
  }

  /**
   * Check if user has permission. Supports wildcard '*' in permission keys.
   */
  async hasPermission(
    userId: string,
    companyId: string,
    requiredPermission: string,
  ): Promise<boolean> {
    const userPermissions = await this.getUserPermissions(userId, companyId);

    return userPermissions.some((perm) => {
      if (perm.key === '*' || perm.key === 'all') return true;
      if (perm.key === requiredPermission) return true;

      // Handle wildcard prefixes e.g. "crm.*" matches "crm.leads.read"
      if (perm.key.endsWith('.*')) {
        const prefix = perm.key.slice(0, -2);
        return requiredPermission.startsWith(prefix);
      }

      return false;
    });
  }

  /**
   * Invalidate permissions cache for a specific user and company.
   */
  async invalidateCache(userId: string, companyId: string): Promise<void> {
    if (!this.redisPlugin.isAvailable()) return;
    await this.redisPlugin.del(this.getCacheKey(userId, companyId));
  }

  // Role CRUD delegates
  async getRoles(companyId: string) {
    return this.rbacRepo.getRoles(companyId);
  }

  async getRoleById(id: string, companyId: string) {
    return this.rbacRepo.findRoleById(id, companyId);
  }

  async createRole(data: {
    companyId: string;
    name: string;
    description?: string;
    isSystem?: boolean;
    createdBy?: string;
  }) {
    return this.rbacRepo.createRole(data);
  }

  async updateRole(
    id: string,
    companyId: string,
    data: { name?: string; description?: string; isActive?: boolean; updatedBy?: string },
  ) {
    return this.rbacRepo.updateRole(id, companyId, data);
  }

  async deleteRole(id: string, companyId: string, deletedBy?: string) {
    return this.rbacRepo.deleteRole(id, companyId, deletedBy);
  }

  async assignPermission(data: {
    companyId: string;
    roleId: string;
    permissionId: string;
    dataScope?: string;
    createdBy?: string;
  }) {
    return this.rbacRepo.assignPermissionToRole(data);
  }

  async removePermission(companyId: string, roleId: string, permissionId: string) {
    return this.rbacRepo.removePermissionFromRole(companyId, roleId, permissionId);
  }

  async assignRoleToUser(companyId: string, userId: string, roleId: string, createdBy?: string) {
    const res = await this.rbacRepo.assignRoleToUser(companyId, userId, roleId, createdBy);
    await this.invalidateCache(userId, companyId);
    return res;
  }

  async removeRoleFromUser(companyId: string, userId: string, roleId: string) {
    const res = await this.rbacRepo.removeRoleFromUser(companyId, userId, roleId);
    await this.invalidateCache(userId, companyId);
    return res;
  }

  async getAllPermissions(companyId: string) {
    return this.rbacRepo.getAllPermissions(companyId);
  }
}
