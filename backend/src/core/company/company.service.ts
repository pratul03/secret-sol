import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/core/prisma';
import { UpdateCompanyDto, CreateBranchDto } from './dto';

@Injectable()
export class CompanyService {
  constructor(private readonly prisma: PrismaService) {}

  async getCompanyProfile(companyId: string) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      include: {
        branches: {
          where: { deletedAt: null },
        },
      },
    });

    if (!company) {
      throw new NotFoundException(`Company with ID ${companyId} not found`);
    }

    return company;
  }

  async updateCompanyProfile(companyId: string, dto: UpdateCompanyDto) {
    return this.prisma.company.update({
      where: { id: companyId },
      data: dto,
    });
  }

  async listBranches(companyId: string) {
    return this.prisma.branch.findMany({
      where: { companyId, deletedAt: null },
      orderBy: { createdAt: 'asc' },
    });
  }

  async createBranch(companyId: string, dto: CreateBranchDto) {
    const existing = await this.prisma.branch.findFirst({
      where: { companyId, code: dto.code, deletedAt: null },
    });

    if (existing) {
      throw new ConflictException(`Branch with code "${dto.code}" already exists`);
    }

    return this.prisma.branch.create({
      data: {
        companyId,
        name: dto.name,
        code: dto.code,
        address: dto.address,
        city: dto.city,
        state: dto.state,
        pincode: dto.pincode,
        phone: dto.phone,
        email: dto.email,
        isHQ: dto.isHQ ?? false,
      },
    });
  }
}
