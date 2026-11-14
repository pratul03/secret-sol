import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import { CreateDealDto, QueryDealDto, UpdateDealDto } from './dto';

@Injectable()
export class DealsRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  async createDeal(companyId: string, dto: CreateDealDto) {
    return this.prisma.deal.create({
      data: {
        companyId,
        dealNumber: dto.dealNumber,
        title: dto.title,
        partyId: dto.partyId,
        contactId: dto.contactId,
        stage: dto.stage ?? 'PROSPECTING',
        amount: new Prisma.Decimal(dto.amount),
        currency: dto.currency ?? 'INR',
        probability: dto.probability ?? 10,
        expectedCloseDate: dto.expectedCloseDate ? new Date(dto.expectedCloseDate) : null,
        assignedToId: dto.assignedToId,
        notes: dto.notes,
        customFields: (dto.customFields as Prisma.InputJsonValue) ?? {},
      },
      include: {
        party: { select: { id: true, name: true, code: true } },
        contact: true,
      },
    });
  }

  async findDealById(companyId: string, id: string) {
    return this.prisma.deal.findFirst({
      where: { id, companyId, deletedAt: null },
      include: {
        party: true,
        contact: true,
        activities: true,
        contracts: true,
        quotations: true,
      },
    });
  }

  async findDealByNumber(companyId: string, dealNumber: string) {
    return this.prisma.deal.findFirst({
      where: { dealNumber, companyId, deletedAt: null },
    });
  }

  async listDeals(companyId: string, query: QueryDealDto) {
    const where: Prisma.DealWhereInput = {
      companyId,
      deletedAt: null,
    };

    if (query.partyId) where.partyId = query.partyId;
    if (query.stage) where.stage = query.stage;
    if (query.assignedToId) where.assignedToId = query.assignedToId;

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { dealNumber: { contains: query.search, mode: 'insensitive' } },
        { party: { name: { contains: query.search, mode: 'insensitive' } } },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.deal.count({ where }),
      this.prisma.deal.findMany({
        where,
        skip: query.skip,
        take: query.take,
        orderBy: { [query.sortBy]: query.sortOrder },
        include: {
          party: { select: { id: true, name: true, code: true } },
          contact: { select: { id: true, firstName: true, lastName: true } },
        },
      }),
    ]);

    return { total, data };
  }

  async updateDeal(companyId: string, id: string, dto: UpdateDealDto) {
    return this.prisma.deal.update({
      where: { id, companyId },
      data: {
        ...(dto.title && { title: dto.title }),
        ...(dto.partyId !== undefined && { partyId: dto.partyId }),
        ...(dto.contactId !== undefined && { contactId: dto.contactId }),
        ...(dto.stage && { stage: dto.stage }),
        ...(dto.amount !== undefined && { amount: new Prisma.Decimal(dto.amount) }),
        ...(dto.currency && { currency: dto.currency }),
        ...(dto.probability !== undefined && { probability: dto.probability }),
        ...(dto.expectedCloseDate !== undefined && {
          expectedCloseDate: dto.expectedCloseDate ? new Date(dto.expectedCloseDate) : null,
        }),
        ...(dto.closedAt !== undefined && {
          closedAt: dto.closedAt ? new Date(dto.closedAt) : null,
        }),
        ...(dto.lostReason !== undefined && { lostReason: dto.lostReason }),
        ...(dto.assignedToId !== undefined && { assignedToId: dto.assignedToId }),
        ...(dto.notes !== undefined && { notes: dto.notes }),
        ...(dto.customFields && { customFields: dto.customFields as Prisma.InputJsonValue }),
        version: { increment: 1 },
      },
      include: { party: true, contact: true },
    });
  }

  async updateStage(companyId: string, id: string, stage: string, lostReason?: string) {
    const isClosed = stage === 'CLOSED_WON' || stage === 'CLOSED_LOST';
    return this.prisma.deal.update({
      where: { id, companyId },
      data: {
        stage,
        ...(lostReason !== undefined && { lostReason }),
        ...(isClosed && { closedAt: new Date() }),
        version: { increment: 1 },
      },
      include: { party: true, contact: true },
    });
  }

  async softDeleteDeal(companyId: string, id: string) {
    return this.prisma.deal.update({
      where: { id, companyId },
      data: { deletedAt: new Date() },
    });
  }

  async getPipelineSummary(companyId: string) {
    const deals = await this.prisma.deal.findMany({
      where: { companyId, deletedAt: null },
      select: { stage: true, amount: true },
    });

    const stages: Record<string, { count: number; totalAmount: Prisma.Decimal }> = {
      PROSPECTING: { count: 0, totalAmount: new Prisma.Decimal(0) },
      QUALIFICATION: { count: 0, totalAmount: new Prisma.Decimal(0) },
      PROPOSAL: { count: 0, totalAmount: new Prisma.Decimal(0) },
      NEGOTIATION: { count: 0, totalAmount: new Prisma.Decimal(0) },
      CLOSED_WON: { count: 0, totalAmount: new Prisma.Decimal(0) },
      CLOSED_LOST: { count: 0, totalAmount: new Prisma.Decimal(0) },
    };

    for (const d of deals) {
      if (!stages[d.stage]) {
        stages[d.stage] = { count: 0, totalAmount: new Prisma.Decimal(0) };
      }
      stages[d.stage].count += 1;
      stages[d.stage].totalAmount = stages[d.stage].totalAmount.plus(d.amount);
    }

    return Object.entries(stages).map(([stage, summary]) => ({
      stage,
      count: summary.count,
      totalAmount: summary.totalAmount,
    }));
  }
}
