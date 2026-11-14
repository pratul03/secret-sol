import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import { ConvertLeadDto, CreateLeadDto, QueryLeadDto, UpdateLeadDto } from './dto';

@Injectable()
export class LeadsRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  async createLead(companyId: string, dto: CreateLeadDto) {
    return this.prisma.lead.create({
      data: {
        companyId,
        leadNumber: dto.leadNumber,
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        phone: dto.phone,
        companyName: dto.companyName,
        source: dto.source ?? 'WEBSITE',
        score: dto.score ?? 0,
        assignedToId: dto.assignedToId,
        notes: dto.notes,
        customFields: (dto.customFields as Prisma.InputJsonValue) ?? {},
      },
    });
  }

  async findLeadById(companyId: string, id: string) {
    return this.prisma.lead.findFirst({
      where: { id, companyId, deletedAt: null },
      include: { activities: true },
    });
  }

  async findLeadByNumber(companyId: string, leadNumber: string) {
    return this.prisma.lead.findFirst({
      where: { leadNumber, companyId, deletedAt: null },
    });
  }

  async listLeads(companyId: string, query: QueryLeadDto) {
    const where: Prisma.LeadWhereInput = {
      companyId,
      deletedAt: null,
    };

    if (query.status) where.status = query.status;
    if (query.source) where.source = query.source;
    if (query.assignedToId) where.assignedToId = query.assignedToId;

    if (query.search) {
      where.OR = [
        { firstName: { contains: query.search, mode: 'insensitive' } },
        { lastName: { contains: query.search, mode: 'insensitive' } },
        { leadNumber: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search, mode: 'insensitive' } },
        { companyName: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.lead.count({ where }),
      this.prisma.lead.findMany({
        where,
        skip: query.skip,
        take: query.take,
        orderBy: { [query.sortBy]: query.sortOrder },
      }),
    ]);

    return { total, data };
  }

  async updateLead(companyId: string, id: string, dto: UpdateLeadDto) {
    return this.prisma.lead.update({
      where: { id, companyId },
      data: {
        ...(dto.firstName && { firstName: dto.firstName }),
        ...(dto.lastName !== undefined && { lastName: dto.lastName }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.companyName !== undefined && { companyName: dto.companyName }),
        ...(dto.source && { source: dto.source }),
        ...(dto.status && { status: dto.status }),
        ...(dto.score !== undefined && { score: dto.score }),
        ...(dto.assignedToId !== undefined && { assignedToId: dto.assignedToId }),
        ...(dto.notes !== undefined && { notes: dto.notes }),
        ...(dto.customFields && { customFields: dto.customFields as Prisma.InputJsonValue }),
        version: { increment: 1 },
      },
    });
  }

  async softDeleteLead(companyId: string, id: string) {
    return this.prisma.lead.update({
      where: { id, companyId },
      data: { deletedAt: new Date() },
    });
  }

  /**
   * Convert qualified lead to customer party, contact, and optional deal opportunity.
   */
  async convertLead(companyId: string, leadId: string, dto: ConvertLeadDto, userId?: string) {
    return this.prisma.$transaction(async (tx) => {
      const lead = await tx.lead.findUnique({
        where: { id: leadId },
      });

      if (!lead) throw new Error('Lead not found');

      // 1. Create Customer Party
      let partyId: string | undefined;
      const partyName = lead.companyName || `${lead.firstName} ${lead.lastName || ''}`.trim();
      const partyCode = `CUST-${lead.leadNumber.replace(/^LEAD-/, '')}`;

      if (dto.createCustomer !== false) {
        const party = await tx.party.create({
          data: {
            companyId,
            name: partyName,
            code: partyCode,
            isCustomer: true,
            isVendor: false,
            email: lead.email,
            phone: lead.phone,
            createdBy: userId,
          },
        });
        partyId = party.id;
      }

      // 2. Create CRM Contact
      const contact = await tx.crmContact.create({
        data: {
          companyId,
          partyId,
          firstName: lead.firstName,
          lastName: lead.lastName,
          email: lead.email,
          phone: lead.phone,
          isPrimary: true,
        },
      });

      // 3. Create Deal if requested
      let dealId: string | undefined;
      if (dto.createDeal !== false) {
        const dealNumber = `DEAL-${lead.leadNumber.replace(/^LEAD-/, '')}`;
        const deal = await tx.deal.create({
          data: {
            companyId,
            dealNumber,
            title: dto.dealTitle ?? `Deal with ${partyName}`,
            partyId,
            contactId: contact.id,
            stage: 'QUALIFICATION',
            amount: new Prisma.Decimal(dto.dealAmount ?? 0),
            currency: 'INR',
            probability: 25,
            assignedToId: lead.assignedToId,
          },
        });
        dealId = deal.id;
      }

      // 4. Update Lead to CONVERTED
      const updatedLead = await tx.lead.update({
        where: { id: leadId },
        data: { status: 'CONVERTED' },
      });

      return {
        lead: updatedLead,
        partyId,
        contactId: contact.id,
        dealId,
      };
    });
  }
}
