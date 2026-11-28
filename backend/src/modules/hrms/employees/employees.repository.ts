import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import {
  CreateDepartmentDto,
  CreateDesignationDto,
  CreateEmployeeDocumentDto,
  CreateEmployeeDto,
  CreateTeamDto,
  QueryEmployeeDto,
  QueryTeamDto,
  UpdateDepartmentDto,
  UpdateDesignationDto,
  UpdateEmployeeDocumentStatusDto,
  UpdateEmployeeDto,
  UpdateTeamDto,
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
      include: { parent: true, children: true, teams: true },
      orderBy: { name: 'asc' },
    });
  }

  async findDepartmentById(companyId: string, id: string) {
    return this.prisma.department.findFirst({
      where: { id, companyId, deletedAt: null },
      include: { parent: true, children: true, teams: true },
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

  // --- Teams ---
  async createTeam(companyId: string, dto: CreateTeamDto, createdBy?: string) {
    return this.prisma.team.create({
      data: {
        companyId,
        name: dto.name,
        code: dto.code.toUpperCase(),
        description: dto.description,
        departmentId: dto.departmentId,
        teamLeadId: dto.teamLeadId,
        customFields: (dto.customFields as Prisma.InputJsonValue) ?? {},
        createdBy,
      },
      include: {
        department: true,
        teamLead: { select: { id: true, firstName: true, lastName: true, employeeCode: true, avatar: true } },
        members: { select: { id: true, firstName: true, lastName: true, employeeCode: true, avatar: true } },
      },
    });
  }

  async listTeams(companyId: string, query?: QueryTeamDto) {
    const where: Prisma.TeamWhereInput = {
      companyId,
      deletedAt: null,
    };
    if (query?.departmentId) where.departmentId = query.departmentId;
    if (query?.teamLeadId) where.teamLeadId = query.teamLeadId;

    return this.prisma.team.findMany({
      where,
      include: {
        department: true,
        teamLead: { select: { id: true, firstName: true, lastName: true, employeeCode: true, avatar: true } },
        members: {
          where: { deletedAt: null },
          select: { id: true, firstName: true, lastName: true, employeeCode: true, avatar: true, status: true },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findTeamById(companyId: string, id: string) {
    return this.prisma.team.findFirst({
      where: { id, companyId, deletedAt: null },
      include: {
        department: true,
        teamLead: { select: { id: true, firstName: true, lastName: true, employeeCode: true, avatar: true } },
        members: {
          where: { deletedAt: null },
          select: { id: true, firstName: true, lastName: true, employeeCode: true, avatar: true, status: true },
        },
      },
    });
  }

  async updateTeam(companyId: string, id: string, dto: UpdateTeamDto, updatedBy?: string) {
    return this.prisma.team.update({
      where: { id, companyId },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.code && { code: dto.code.toUpperCase() }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.departmentId !== undefined && { departmentId: dto.departmentId }),
        ...(dto.teamLeadId !== undefined && { teamLeadId: dto.teamLeadId }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.customFields && { customFields: dto.customFields as Prisma.InputJsonValue }),
        updatedBy,
      },
      include: {
        department: true,
        teamLead: { select: { id: true, firstName: true, lastName: true, employeeCode: true, avatar: true } },
        members: { select: { id: true, firstName: true, lastName: true, employeeCode: true, avatar: true } },
      },
    });
  }

  async deleteTeam(companyId: string, id: string, deletedBy?: string) {
    return this.prisma.team.update({
      where: { id, companyId },
      data: {
        deletedAt: new Date(),
        updatedBy: deletedBy,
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
        avatar: dto.avatar,
        dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : null,
        gender: dto.gender,
        bloodGroup: dto.bloodGroup,
        maritalStatus: dto.maritalStatus,
        joiningDate: new Date(dto.joiningDate),
        confirmationDate: dto.confirmationDate ? new Date(dto.confirmationDate) : null,
        status: 'ACTIVE',
        employmentType: dto.employmentType ?? 'FULL_TIME',
        workMode: dto.workMode ?? 'ONSITE',
        probationPeriodDays: dto.probationPeriodDays ?? 90,
        probationEndDate: dto.probationEndDate ? new Date(dto.probationEndDate) : null,
        probationStatus: dto.probationStatus ?? 'CONFIRMED',
        noticePeriodDays: dto.noticePeriodDays ?? 30,
        departmentId: dto.departmentId,
        designationId: dto.designationId,
        teamId: dto.teamId,
        managerId: dto.managerId,
        emergencyContactName: dto.emergencyContactName,
        emergencyContactPhone: dto.emergencyContactPhone,
        emergencyContactRelation: dto.emergencyContactRelation,
        currentAddress: (dto.currentAddress as Prisma.InputJsonValue) ?? {},
        permanentAddress: (dto.permanentAddress as Prisma.InputJsonValue) ?? {},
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
        team: true,
        manager: { select: { id: true, firstName: true, lastName: true, employeeCode: true, avatar: true } },
      },
    });
  }

  async findEmployeeById(companyId: string, id: string) {
    return this.prisma.employee.findFirst({
      where: { id, companyId, deletedAt: null },
      include: {
        department: true,
        designation: true,
        team: {
          include: {
            teamLead: { select: { id: true, firstName: true, lastName: true, employeeCode: true, avatar: true } },
          },
        },
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
            email: true,
            phone: true,
            avatar: true,
            designation: true,
          },
        },
        directReports: {
          where: { deletedAt: null },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
            email: true,
            avatar: true,
            status: true,
            designation: true,
          },
        },
        documents: {
          orderBy: { createdAt: 'desc' },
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
    if (query.teamId) where.teamId = query.teamId;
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
          team: true,
          manager: { select: { id: true, firstName: true, lastName: true, employeeCode: true, avatar: true } },
          _count: {
            select: { directReports: true, documents: true },
          },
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
        ...(dto.avatar !== undefined && { avatar: dto.avatar }),
        ...(dto.dateOfBirth && { dateOfBirth: new Date(dto.dateOfBirth) }),
        ...(dto.gender !== undefined && { gender: dto.gender }),
        ...(dto.bloodGroup !== undefined && { bloodGroup: dto.bloodGroup }),
        ...(dto.maritalStatus !== undefined && { maritalStatus: dto.maritalStatus }),
        ...(dto.joiningDate && { joiningDate: new Date(dto.joiningDate) }),
        ...(dto.confirmationDate !== undefined && {
          confirmationDate: dto.confirmationDate ? new Date(dto.confirmationDate) : null,
        }),
        ...(dto.relievingDate !== undefined && {
          relievingDate: dto.relievingDate ? new Date(dto.relievingDate) : null,
        }),
        ...(dto.status && { status: dto.status }),
        ...(dto.employmentType !== undefined && { employmentType: dto.employmentType }),
        ...(dto.workMode !== undefined && { workMode: dto.workMode }),
        ...(dto.probationPeriodDays !== undefined && { probationPeriodDays: dto.probationPeriodDays }),
        ...(dto.probationEndDate !== undefined && {
          probationEndDate: dto.probationEndDate ? new Date(dto.probationEndDate) : null,
        }),
        ...(dto.probationStatus !== undefined && { probationStatus: dto.probationStatus }),
        ...(dto.noticePeriodDays !== undefined && { noticePeriodDays: dto.noticePeriodDays }),
        ...(dto.departmentId !== undefined && { departmentId: dto.departmentId }),
        ...(dto.designationId !== undefined && { designationId: dto.designationId }),
        ...(dto.teamId !== undefined && { teamId: dto.teamId }),
        ...(dto.managerId !== undefined && { managerId: dto.managerId }),
        ...(dto.userId !== undefined && { userId: dto.userId }),
        ...(dto.emergencyContactName !== undefined && { emergencyContactName: dto.emergencyContactName }),
        ...(dto.emergencyContactPhone !== undefined && { emergencyContactPhone: dto.emergencyContactPhone }),
        ...(dto.emergencyContactRelation !== undefined && { emergencyContactRelation: dto.emergencyContactRelation }),
        ...(dto.currentAddress !== undefined && { currentAddress: dto.currentAddress as Prisma.InputJsonValue }),
        ...(dto.permanentAddress !== undefined && { permanentAddress: dto.permanentAddress as Prisma.InputJsonValue }),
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
        team: true,
        manager: true,
        documents: true,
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

  // --- Employee Documents ---
  async createDocument(companyId: string, employeeId: string, dto: CreateEmployeeDocumentDto) {
    return this.prisma.employeeDocument.create({
      data: {
        companyId,
        employeeId,
        documentType: dto.documentType,
        title: dto.title,
        fileName: dto.fileName,
        fileUrl: dto.fileUrl,
        fileSize: dto.fileSize,
        mimeType: dto.mimeType,
        notes: dto.notes,
        status: 'PENDING',
      },
    });
  }

  async listEmployeeDocuments(companyId: string, employeeId: string) {
    return this.prisma.employeeDocument.findMany({
      where: { companyId, employeeId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateDocumentStatus(
    companyId: string,
    documentId: string,
    dto: UpdateEmployeeDocumentStatusDto,
    verifiedBy?: string,
  ) {
    return this.prisma.employeeDocument.update({
      where: { id: documentId, companyId },
      data: {
        status: dto.status,
        notes: dto.notes,
        ...(dto.status === 'VERIFIED' && {
          verifiedBy: verifiedBy || 'HR Admin',
          verifiedAt: new Date(),
        }),
      },
    });
  }

  async deleteDocument(companyId: string, documentId: string) {
    return this.prisma.employeeDocument.delete({
      where: { id: documentId, companyId },
    });
  }

  // --- Hierarchy Tree ---
  async getHierarchyTree(companyId: string) {
    const allEmployees = await this.prisma.employee.findMany({
      where: { companyId, deletedAt: null },
      select: {
        id: true,
        employeeCode: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        avatar: true,
        status: true,
        managerId: true,
        department: { select: { id: true, name: true, code: true } },
        designation: { select: { id: true, name: true, level: true } },
        team: { select: { id: true, name: true, code: true } },
      },
      orderBy: { joiningDate: 'asc' },
    });

    const empMap = new Map<string, any>();
    allEmployees.forEach((emp) => {
      empMap.set(emp.id, { ...emp, directReports: [] });
    });

    const roots: any[] = [];
    allEmployees.forEach((emp) => {
      if (emp.managerId && empMap.has(emp.managerId)) {
        empMap.get(emp.managerId)!.directReports.push(empMap.get(emp.id)!);
      } else {
        roots.push(empMap.get(emp.id)!);
      }
    });

    return roots;
  }
}
