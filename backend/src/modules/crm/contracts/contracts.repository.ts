import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import { CreateContractDto, QueryContractDto, UpdateContractDto } from './dto';

@Injectable()
export class ContractsRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  async createContract(companyId: string, dto: CreateContractDto) {
    return this.prisma.contract.create({
      data: {
        companyId,
        contractNumber: dto.contractNumber,
        title: dto.title,
        partyId: dto.partyId,
        dealId: dto.dealId,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        value: new Prisma.Decimal(dto.value),
        currency: dto.currency ?? 'INR',
        status: 'DRAFT',
        terms: dto.terms,
        customFields: (dto.customFields as Prisma.InputJsonValue) ?? {},
      },
      include: {
        party: { select: { id: true, name: true, code: true } },
        deal: { select: { id: true, dealNumber: true, title: true } },
      },
    });
  }

  async findContractById(companyId: string, id: string) {
    return this.prisma.contract.findFirst({
      where: { id, companyId, deletedAt: null },
      include: { party: true, deal: true },
    });
  }

  async findContractByNumber(companyId: string, contractNumber: string) {
    return this.prisma.contract.findFirst({
      where: { contractNumber, companyId, deletedAt: null },
    });
  }

  async listContracts(companyId: string, query: QueryContractDto) {
    const where: Prisma.ContractWhereInput = {
      companyId,
      deletedAt: null,
    };

    if (query.partyId) where.partyId = query.partyId;
    if (query.status) where.status = query.status;

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { contractNumber: { contains: query.search, mode: 'insensitive' } },
        { party: { name: { contains: query.search, mode: 'insensitive' } } },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.contract.count({ where }),
      this.prisma.contract.findMany({
        where,
        skip: query.skip,
        take: query.take,
        orderBy: { [query.sortBy]: query.sortOrder },
        include: {
          party: { select: { id: true, name: true, code: true } },
        },
      }),
    ]);

    return { total, data };
  }

  async updateContract(companyId: string, id: string, dto: UpdateContractDto) {
    return this.prisma.contract.update({
      where: { id, companyId },
      data: {
        ...(dto.title && { title: dto.title }),
        ...(dto.startDate && { startDate: new Date(dto.startDate) }),
        ...(dto.endDate && { endDate: new Date(dto.endDate) }),
        ...(dto.value !== undefined && { value: new Prisma.Decimal(dto.value) }),
        ...(dto.currency && { currency: dto.currency }),
        ...(dto.status && { status: dto.status }),
        ...(dto.terms !== undefined && { terms: dto.terms }),
        ...(dto.customFields && { customFields: dto.customFields as Prisma.InputJsonValue }),
        version: { increment: 1 },
      },
      include: { party: true, deal: true },
    });
  }

  async softDeleteContract(companyId: string, id: string) {
    return this.prisma.contract.update({
      where: { id, companyId },
      data: { deletedAt: new Date() },
    });
  }
}
