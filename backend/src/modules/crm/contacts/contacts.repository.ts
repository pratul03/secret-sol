import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import { CreateCrmContactDto, QueryCrmContactDto, UpdateCrmContactDto } from './dto';

@Injectable()
export class ContactsRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  async createContact(companyId: string, dto: CreateCrmContactDto) {
    if (dto.isPrimary && dto.partyId) {
      await this.prisma.crmContact.updateMany({
        where: { partyId: dto.partyId, companyId },
        data: { isPrimary: false },
      });
    }

    return this.prisma.crmContact.create({
      data: {
        companyId,
        partyId: dto.partyId,
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        phone: dto.phone,
        mobile: dto.mobile,
        jobTitle: dto.jobTitle,
        department: dto.department,
        isPrimary: dto.isPrimary ?? false,
        notes: dto.notes,
        customFields: (dto.customFields as Prisma.InputJsonValue) ?? {},
      },
      include: { party: true },
    });
  }

  async findContactById(companyId: string, id: string) {
    return this.prisma.crmContact.findFirst({
      where: { id, companyId, deletedAt: null },
      include: { party: true, deals: true, activities: true },
    });
  }

  async listContacts(companyId: string, query: QueryCrmContactDto) {
    const where: Prisma.CrmContactWhereInput = {
      companyId,
      deletedAt: null,
    };

    if (query.partyId) where.partyId = query.partyId;

    if (query.search) {
      where.OR = [
        { firstName: { contains: query.search, mode: 'insensitive' } },
        { lastName: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search, mode: 'insensitive' } },
        { mobile: { contains: query.search, mode: 'insensitive' } },
        { party: { name: { contains: query.search, mode: 'insensitive' } } },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.crmContact.count({ where }),
      this.prisma.crmContact.findMany({
        where,
        skip: query.skip,
        take: query.take,
        orderBy: { [query.sortBy]: query.sortOrder },
        include: { party: { select: { id: true, name: true, code: true } } },
      }),
    ]);

    return { total, data };
  }

  async updateContact(companyId: string, id: string, dto: UpdateCrmContactDto) {
    if (dto.isPrimary && dto.partyId) {
      await this.prisma.crmContact.updateMany({
        where: { partyId: dto.partyId, companyId },
        data: { isPrimary: false },
      });
    }

    return this.prisma.crmContact.update({
      where: { id, companyId },
      data: {
        ...(dto.firstName && { firstName: dto.firstName }),
        ...(dto.lastName !== undefined && { lastName: dto.lastName }),
        ...(dto.partyId !== undefined && { partyId: dto.partyId }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.mobile !== undefined && { mobile: dto.mobile }),
        ...(dto.jobTitle !== undefined && { jobTitle: dto.jobTitle }),
        ...(dto.department !== undefined && { department: dto.department }),
        ...(dto.isPrimary !== undefined && { isPrimary: dto.isPrimary }),
        ...(dto.notes !== undefined && { notes: dto.notes }),
        ...(dto.customFields && { customFields: dto.customFields as Prisma.InputJsonValue }),
      },
      include: { party: true },
    });
  }

  async softDeleteContact(companyId: string, id: string) {
    return this.prisma.crmContact.update({
      where: { id, companyId },
      data: { deletedAt: new Date() },
    });
  }
}
