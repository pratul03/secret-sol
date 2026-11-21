import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/core/prisma/prisma.service';
import { BaseRepository } from '@/core/common/base/base.repository';

@Injectable()
export class RbacRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  async getUserRolesWithPermissions(userId: string, companyId: string) {
    return this.prisma.userRole.findMany({
      where: {
        userId,
        companyId,
        deletedAt: null,
      },
      include: {
        role: {
          include: {
            rolePermissions: {
              where: { deletedAt: null },
              include: {
                permission: true,
              },
            },
          },
        },
      },
    });
  }

  async getRoles(companyId: string) {
    return this.prisma.role.findMany({
      where: { companyId, deletedAt: null },
      include: {
        rolePermissions: {
          where: { deletedAt: null },
          include: {
            permission: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findRoleById(id: string, companyId: string) {
    return this.prisma.role.findFirst({
      where: { id, companyId, deletedAt: null },
      include: {
        rolePermissions: {
          where: { deletedAt: null },
          include: {
            permission: true,
          },
        },
      },
    });
  }

  async createRole(data: {
    companyId: string;
    name: string;
    description?: string;
    isSystem?: boolean;
    createdBy?: string;
  }) {
    return this.prisma.role.create({
      data: {
        companyId: data.companyId,
        name: data.name,
        description: data.description,
        isSystem: data.isSystem ?? false,
        createdBy: data.createdBy,
      },
    });
  }

  async updateRole(
    id: string,
    companyId: string,
    data: {
      name?: string;
      description?: string;
      isActive?: boolean;
      updatedBy?: string;
    },
  ) {
    return this.prisma.role.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  async deleteRole(id: string, companyId: string, deletedBy?: string) {
    return this.softDelete('role', id, deletedBy);
  }

  async assignPermissionToRole(data: {
    companyId: string;
    roleId: string;
    permissionId: string;
    dataScope?: string;
    createdBy?: any;
  }) {
    let permId = data.permissionId;
    if (permId.includes('.')) {
      const p = await this.prisma.permission.findFirst({
        where: { companyId: data.companyId, key: permId, deletedAt: null },
      });
      if (p) permId = p.id;
    }

    const createdBy =
      typeof data.createdBy === 'object' && data.createdBy !== null
        ? data.createdBy.id || data.createdBy.userId || null
        : typeof data.createdBy === 'string'
          ? data.createdBy
          : null;

    return this.prisma.rolePermission.upsert({
      where: {
        companyId_roleId_permissionId: {
          companyId: data.companyId,
          roleId: data.roleId,
          permissionId: permId,
        },
      },
      update: {
        dataScope: data.dataScope ?? 'COMPANY',
        deletedAt: null,
      },
      create: {
        companyId: data.companyId,
        roleId: data.roleId,
        permissionId: permId,
        dataScope: data.dataScope ?? 'COMPANY',
        createdBy,
      },
    });
  }

  async removePermissionFromRole(companyId: string, roleId: string, permissionIdOrKey: string) {
    return this.prisma.rolePermission.deleteMany({
      where: {
        companyId,
        roleId,
        OR: [
          { permissionId: permissionIdOrKey },
          { permission: { key: permissionIdOrKey } },
          { id: permissionIdOrKey },
        ],
      },
    });
  }

  async assignRoleToUser(companyId: string, userId: string, roleId: string, createdBy?: string) {
    return this.prisma.userRole.upsert({
      where: {
        companyId_userId_roleId: {
          companyId,
          userId,
          roleId,
        },
      },
      update: {
        deletedAt: null,
      },
      create: {
        companyId,
        userId,
        roleId,
        createdBy,
      },
    });
  }

  async removeRoleFromUser(companyId: string, userId: string, roleId: string) {
    return this.prisma.userRole.deleteMany({
      where: {
        companyId,
        userId,
        roleId,
      },
    });
  }

  async getAllPermissions(companyId: string) {
    return this.prisma.permission.findMany({
      where: { companyId, deletedAt: null },
      orderBy: [{ module: 'asc' }, { resource: 'asc' }, { action: 'asc' }],
    });
  }
}
