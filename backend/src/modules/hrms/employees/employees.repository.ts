import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import {
  CreateDepartmentDto,
  CreateDesignationDto,
  CreateEmployeeDto,
  QueryEmployeeDto,
  UpdateDepartmentDto,
  UpdateDesignationDto,
  UpdateEmployeeDto,
} from './dto';

@Injectable()
export class EmployeesRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  // --- Departments ---
  async createDepartment(companyId: string, dto: CreateDepartmentDto, createdBy?: string) {
    return this.prisma.department.create({
      data: {
        companyId,
        name: dto.name,
        code: dto.code.toUpperCase(),
        parentId: dto.parentId,
        headId: dto.headId,
        createdBy,
      },
      include: { parent: true },
    });
  }

  async listDepartments(companyId: string) {
    return this.prisma.department.findMany({
      where: { companyId, deletedAt: null },
      include: { parent: true, children: true },
      orderBy: { name: 'asc' },
    });
  }

  async findDepartmentById(companyId: string, id: string) {
    return this.prisma.department.findFirst({
      where: { id, companyId, deletedAt: null },
      include: { parent: true, children: true },
    });
  }

  async updateDepartment(
    companyId: string,
    id: string,
    dto: UpdateDepartmentDto,
    updatedBy?: string,
  ) {
    return this.prisma.department.update({
      where: { id, companyId },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.code && { code: dto.code.toUpperCase() }),
        ...(dto.parentId !== undefined && { parentId: dto.parentId }),
        ...(dto.headId !== undefined && { headId: dto.headId }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        updatedBy,
        version: { increment: 1 },
      },
    });
  }

  // --- Designations ---
  async createDesignation(companyId: string, dto: CreateDesignationDto, createdBy?: string) {
    return this.prisma.designation.create({
      data: {
        companyId,
        name: dto.name,
        level: dto.level ?? 1,
        createdBy,
      },
    });
  }

  async listDesignations(companyId: string) {
    return this.prisma.designation.findMany({
      where: { companyId, deletedAt: null },
      orderBy: { level: 'asc' },
    });
  }

  async findDesignationById(companyId: string, id: string) {
    return this.prisma.designation.findFirst({
      where: { id, companyId, deletedAt: null },
    });
  }

  async updateDesignation(
    companyId: string,
    id: string,
    dto: UpdateDesignationDto,
    updatedBy?: string,
  ) {
    return this.prisma.designation.update({
      where: { id, companyId },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.level !== undefined && { level: dto.level }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        updatedBy,
        version: { increment: 1 },
      },
    });
  }

  // --- Employees ---
  async createEmployee(companyId: string, dto: CreateEmployeeDto, createdBy?: string) {
    return this.prisma.employee.create({
      data: {
        companyId,
        userId: dto.userId,
        employeeCode: dto.employeeCode.toUpperCase(),
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email.toLowerCase(),
        phone: dto.phone,
        dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : null,
        gender: dto.gender,
        joiningDate: new Date(dto.joiningDate),
        confirmationDate: dto.confirmationDate ? new Date(dto.confirmationDate) : null,
        status: 'ACTIVE',
        departmentId: dto.departmentId,
        designationId: dto.designationId,
        managerId: dto.managerId,
        pan: dto.pan?.toUpperCase(),
        aadhaar: dto.aadhaar,
        uan: dto.uan,
        pfNumber: dto.pfNumber,
        esiNumber: dto.esiNumber,
        bankAccountNumber: dto.bankAccountNumber,
        bankIfsc: dto.bankIfsc?.toUpperCase(),
        bankName: dto.bankName,
        customFields: (dto.customFields as Prisma.InputJsonValue) ?? {},
        createdBy,
      },
      include: {
        department: true,
        designation: true,
        manager: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
      },
    });
  }

  async findEmployeeById(companyId: string, id: string) {
    return this.prisma.employee.findFirst({
      where: { id, companyId, deletedAt: null },
      include: {
        department: true,
        designation: true,
        manager: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
        directReports: {
          select: { id: true, firstName: true, lastName: true, employeeCode: true },
        },
      },
    });
  }

  async findEmployeeByCode(companyId: string, code: string) {
    return this.prisma.employee.findFirst({
      where: { employeeCode: code.toUpperCase(), companyId, deletedAt: null },
    });
  }

  async findEmployeeByEmail(companyId: string, email: string) {
    return this.prisma.employee.findFirst({
      where: { email: email.toLowerCase(), companyId, deletedAt: null },
    });
  }

  async listEmployees(companyId: string, query: QueryEmployeeDto) {
    const where: Prisma.EmployeeWhereInput = {
      companyId,
      deletedAt: null,
    };

    if (query.departmentId) where.departmentId = query.departmentId;
    if (query.designationId) where.designationId = query.designationId;
    if (query.managerId) where.managerId = query.managerId;
    if (query.status) where.status = query.status;

    if (query.search) {
      where.OR = [
        { firstName: { contains: query.search, mode: 'insensitive' } },
        { lastName: { contains: query.search, mode: 'insensitive' } },
        { employeeCode: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.employee.count({ where }),
      this.prisma.employee.findMany({
        where,
        skip: query.skip,
        take: query.take,
        orderBy: { [query.sortBy]: query.sortOrder },
        include: {
          department: true,
          designation: true,
          manager: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
        },
      }),
    ]);

    return { total, data };
  }

  async updateEmployee(companyId: string, id: string, dto: UpdateEmployeeDto, updatedBy?: string) {
    return this.prisma.employee.update({
      where: { id, companyId },
      data: {
        ...(dto.firstName && { firstName: dto.firstName }),
        ...(dto.lastName && { lastName: dto.lastName }),
        ...(dto.email && { email: dto.email.toLowerCase() }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.dateOfBirth && { dateOfBirth: new Date(dto.dateOfBirth) }),
        ...(dto.gender !== undefined && { gender: dto.gender }),
        ...(dto.joiningDate && { joiningDate: new Date(dto.joiningDate) }),
        ...(dto.confirmationDate !== undefined && {
          confirmationDate: dto.confirmationDate ? new Date(dto.confirmationDate) : null,
        }),
        ...(dto.relievingDate !== undefined && {
          relievingDate: dto.relievingDate ? new Date(dto.relievingDate) : null,
        }),
        ...(dto.status && { status: dto.status }),
        ...(dto.departmentId !== undefined && { departmentId: dto.departmentId }),
        ...(dto.designationId !== undefined && { designationId: dto.designationId }),
        ...(dto.managerId !== undefined && { managerId: dto.managerId }),
        ...(dto.userId !== undefined && { userId: dto.userId }),
        ...(dto.pan !== undefined && { pan: dto.pan?.toUpperCase() }),
        ...(dto.aadhaar !== undefined && { aadhaar: dto.aadhaar }),
        ...(dto.uan !== undefined && { uan: dto.uan }),
        ...(dto.pfNumber !== undefined && { pfNumber: dto.pfNumber }),
        ...(dto.esiNumber !== undefined && { esiNumber: dto.esiNumber }),
        ...(dto.bankAccountNumber !== undefined && { bankAccountNumber: dto.bankAccountNumber }),
        ...(dto.bankIfsc !== undefined && { bankIfsc: dto.bankIfsc?.toUpperCase() }),
        ...(dto.bankName !== undefined && { bankName: dto.bankName }),
        ...(dto.customFields && { customFields: dto.customFields as Prisma.InputJsonValue }),
        updatedBy,
        version: { increment: 1 },
      },
      include: {
        department: true,
        designation: true,
        manager: true,
      },
    });
  }

  async softDeleteEmployee(companyId: string, id: string, deletedBy?: string) {
    return this.prisma.employee.update({
      where: { id, companyId },
      data: {
        deletedAt: new Date(),
        updatedBy: deletedBy,
      },
    });
  }
}
