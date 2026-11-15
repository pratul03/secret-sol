import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import {
  CreatePartyAddressDto,
  CreatePartyBankAccountDto,
  CreatePartyDto,
  CreateTaxRateDto,
  QueryPartyDto,
  UpdatePartyDto,
  UpdateTaxRateDto,
} from './dto';

@Injectable()
export class PartiesRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  async createParty(companyId: string, dto: CreatePartyDto, createdBy?: string) {
    return this.prisma.party.create({
      data: {
        companyId,
        name: dto.name,
        code: dto.code,
        partyType: dto.partyType ?? 'COMPANY',
        isCustomer: dto.isCustomer ?? false,
        isVendor: dto.isVendor ?? false,
        email: dto.email,
        phone: dto.phone,
        mobile: dto.mobile,
        website: dto.website,
        gstin: dto.gstin,
        pan: dto.pan,
        currency: dto.currency ?? 'INR',
        creditLimit: dto.creditLimit !== undefined ? new Prisma.Decimal(dto.creditLimit) : null,
        creditPeriodDays: dto.creditPeriodDays ?? 0,
        customFields: (dto.customFields as Prisma.InputJsonValue) ?? {},
        createdBy,
      },
      include: {
        addresses: { where: { deletedAt: null } },
        bankAccounts: { where: { deletedAt: null } },
      },
    });
  }

  async findPartyById(companyId: string, id: string) {
    return this.prisma.party.findFirst({
      where: { id, companyId, deletedAt: null },
      include: {
        addresses: { where: { deletedAt: null } },
        bankAccounts: { where: { deletedAt: null } },
      },
    });
  }

  async findPartyByCode(companyId: string, code: string) {
    return this.prisma.party.findFirst({
      where: { code, companyId, deletedAt: null },
    });
  }

  async listParties(companyId: string, query: QueryPartyDto) {
    const where: Prisma.PartyWhereInput = {
      companyId,
      deletedAt: null,
    };

    if (query.isCustomer !== undefined) where.isCustomer = query.isCustomer;
    if (query.isVendor !== undefined) where.isVendor = query.isVendor;
    if (query.isActive !== undefined) where.isActive = query.isActive;

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { code: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search, mode: 'insensitive' } },
        { gstin: { contains: query.search, mode: 'insensitive' } },
        { pan: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.party.count({ where }),
      this.prisma.party.findMany({
        where,
        skip: query.skip,
        take: query.take,
        orderBy: { [query.sortBy]: query.sortOrder },
        include: {
          addresses: { where: { deletedAt: null, isDefault: true } },
          bankAccounts: { where: { deletedAt: null, isDefault: true } },
        },
      }),
    ]);

    return { total, data };
  }

  async updateParty(companyId: string, id: string, dto: UpdatePartyDto, updatedBy?: string) {
    return this.prisma.party.update({
      where: { id, companyId },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.code && { code: dto.code }),
        ...(dto.partyType && { partyType: dto.partyType }),
        ...(dto.isCustomer !== undefined && { isCustomer: dto.isCustomer }),
        ...(dto.isVendor !== undefined && { isVendor: dto.isVendor }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.mobile !== undefined && { mobile: dto.mobile }),
        ...(dto.website !== undefined && { website: dto.website }),
        ...(dto.gstin !== undefined && { gstin: dto.gstin }),
        ...(dto.pan !== undefined && { pan: dto.pan }),
        ...(dto.currency && { currency: dto.currency }),
        ...(dto.creditLimit !== undefined && {
          creditLimit: dto.creditLimit !== null ? new Prisma.Decimal(dto.creditLimit) : null,
        }),
        ...(dto.creditPeriodDays !== undefined && { creditPeriodDays: dto.creditPeriodDays }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.customFields && { customFields: dto.customFields as Prisma.InputJsonValue }),
        updatedBy,
        version: { increment: 1 },
      },
      include: {
        addresses: { where: { deletedAt: null } },
        bankAccounts: { where: { deletedAt: null } },
      },
    });
  }

  async softDeleteParty(companyId: string, id: string, deletedBy?: string) {
    return this.prisma.party.update({
      where: { id, companyId },
      data: {
        deletedAt: new Date(),
        updatedBy: deletedBy,
      },
    });
  }

  // --- Addresses ---
  async addAddress(
    companyId: string,
    partyId: string,
    dto: CreatePartyAddressDto,
    createdBy?: string,
  ) {
    if (dto.isDefault) {
      await this.prisma.partyAddress.updateMany({
        where: { partyId, companyId, addressType: dto.addressType },
        data: { isDefault: false },
      });
    }

    return this.prisma.partyAddress.create({
      data: {
        companyId,
        partyId,
        addressType: dto.addressType,
        addressLine1: dto.addressLine1,
        addressLine2: dto.addressLine2,
        city: dto.city,
        state: dto.state,
        stateCode: dto.stateCode,
        pincode: dto.pincode,
        country: dto.country ?? 'IN',
        isDefault: dto.isDefault ?? false,
        createdBy,
      },
    });
  }

  async deleteAddress(companyId: string, addressId: string, deletedBy?: string) {
    return this.prisma.partyAddress.update({
      where: { id: addressId, companyId },
      data: { deletedAt: new Date(), updatedBy: deletedBy },
    });
  }

  // --- Bank Accounts ---
  async addBankAccount(
    companyId: string,
    partyId: string,
    dto: CreatePartyBankAccountDto,
    createdBy?: string,
  ) {
    if (dto.isDefault) {
      await this.prisma.partyBankAccount.updateMany({
        where: { partyId, companyId },
        data: { isDefault: false },
      });
    }

    return this.prisma.partyBankAccount.create({
      data: {
        companyId,
        partyId,
        accountHolder: dto.accountHolder,
        bankName: dto.bankName,
        accountNumber: dto.accountNumber,
        ifscCode: dto.ifscCode,
        branchName: dto.branchName,
        accountType: dto.accountType ?? 'CURRENT',
        isDefault: dto.isDefault ?? false,
        createdBy,
      },
    });
  }

  async deleteBankAccount(companyId: string, bankAccountId: string, deletedBy?: string) {
    return this.prisma.partyBankAccount.update({
      where: { id: bankAccountId, companyId },
      data: { deletedAt: new Date(), updatedBy: deletedBy },
    });
  }

  // --- Tax Rates ---
  async createTaxRate(companyId: string, dto: CreateTaxRateDto, createdBy?: string) {
    if (dto.isDefault) {
      await this.prisma.taxRate.updateMany({
        where: { companyId },
        data: { isDefault: false },
      });
    }

    return this.prisma.taxRate.create({
      data: {
        companyId,
        name: dto.name,
        code: dto.code,
        cgstRate: new Prisma.Decimal(dto.cgstRate),
        sgstRate: new Prisma.Decimal(dto.sgstRate),
        igstRate: new Prisma.Decimal(dto.igstRate),
        cessRate: new Prisma.Decimal(dto.cessRate ?? 0),
        isDefault: dto.isDefault ?? false,
        createdBy,
      },
    });
  }

  async listTaxRates(companyId: string) {
    return this.prisma.taxRate.findMany({
      where: { companyId, deletedAt: null },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findTaxRateById(companyId: string, id: string) {
    return this.prisma.taxRate.findFirst({
      where: { id, companyId, deletedAt: null },
    });
  }

  async updateTaxRate(companyId: string, id: string, dto: UpdateTaxRateDto, updatedBy?: string) {
    return this.prisma.taxRate.update({
      where: { id, companyId },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.code && { code: dto.code }),
        ...(dto.cgstRate !== undefined && { cgstRate: new Prisma.Decimal(dto.cgstRate) }),
        ...(dto.sgstRate !== undefined && { sgstRate: new Prisma.Decimal(dto.sgstRate) }),
        ...(dto.igstRate !== undefined && { igstRate: new Prisma.Decimal(dto.igstRate) }),
        ...(dto.cessRate !== undefined && { cessRate: new Prisma.Decimal(dto.cessRate) }),
        ...(dto.isDefault !== undefined && { isDefault: dto.isDefault }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        updatedBy,
      },
    });
  }
}
