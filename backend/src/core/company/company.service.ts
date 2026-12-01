import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '@/core/prisma';
import { FEATURE, findFeatureByCode } from '@/core/common/constants/feature.constants';
import {
  UpdateCompanyDto,
  CreateBranchDto,
  UpdateThemePreferencesDto,
  ToggleFeatureModuleDto,
} from './dto';

export interface HorizonThemeConfig {
  brandName: string;
  preset: string;
  mode: 'light' | 'dark' | 'system';
  accent: string;
  primary: string;
  darkAccent: string;
  compactSidebar: boolean;
}

const DEFAULT_HORIZON_THEME: HorizonThemeConfig = {
  brandName: 'solERP',
  preset: 'horizon',
  mode: 'light',
  accent: '#bc411c',
  primary: '#dc471a',
  darkAccent: '#ff995e',
  compactSidebar: false,
};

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

  async getBranding(companyId: string) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      select: {
        id: true,
        name: true,
        slug: true,
        logoUrl: true,
        customFields: true,
      },
    });

    if (!company) {
      throw new NotFoundException(`Company with ID ${companyId} not found`);
    }

    const customFields = (company.customFields as Record<string, unknown> | null) ?? {};
    const savedTheme = (customFields['theme'] as Partial<HorizonThemeConfig> | undefined) ?? {};

    return {
      companyId: company.id,
      name: company.name,
      slug: company.slug,
      logoUrl: company.logoUrl,
      theme: {
        ...DEFAULT_HORIZON_THEME,
        ...savedTheme,
      },
    };
  }

  async updatePreferences(companyId: string, dto: UpdateThemePreferencesDto) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      select: { id: true, logoUrl: true, customFields: true },
    });

    if (!company) {
      throw new NotFoundException(`Company with ID ${companyId} not found`);
    }

    const customFields = (company.customFields as Record<string, unknown> | null) ?? {};
    const existingTheme = (customFields['theme'] as Partial<HorizonThemeConfig> | undefined) ?? {};

    const nextTheme: HorizonThemeConfig = {
      ...DEFAULT_HORIZON_THEME,
      ...existingTheme,
      ...(dto.mode !== undefined ? { mode: dto.mode } : {}),
      ...(dto.preset !== undefined ? { preset: dto.preset } : {}),
      ...(dto.accent !== undefined ? { accent: dto.accent } : {}),
      ...(dto.primary !== undefined ? { primary: dto.primary } : {}),
      ...(dto.darkAccent !== undefined ? { darkAccent: dto.darkAccent } : {}),
      ...(dto.compactSidebar !== undefined ? { compactSidebar: dto.compactSidebar } : {}),
    };

    const nextCustomFields = {
      ...customFields,
      theme: nextTheme,
    } as unknown as Prisma.InputJsonValue;

    const updated = await this.prisma.company.update({
      where: { id: companyId },
      data: {
        ...(dto.logoUrl !== undefined ? { logoUrl: dto.logoUrl } : {}),
        customFields: nextCustomFields,
      },
      select: { id: true, name: true, slug: true, logoUrl: true, customFields: true },
    });

    return {
      companyId: updated.id,
      name: updated.name,
      slug: updated.slug,
      logoUrl: updated.logoUrl,
      theme: nextTheme,
    };
  }

  async listModules(companyId: string) {
    const settings = await this.prisma.featureSetting.findMany({
      where: { companyId },
    });
    const settingMap = new Map(settings.map((s) => [s.featureCode, s]));

    return Object.entries(FEATURE).map(([name, def]) => {
      const setting = settingMap.get(def.code);
      return {
        name,
        code: def.code,
        key: def.key,
        requires: def.requires,
        isEnabled: setting ? setting.isEnabled : true,
      };
    });
  }

  async toggleModule(companyId: string, dto: ToggleFeatureModuleDto) {
    const feature = findFeatureByCode(dto.featureCode);
    if (!feature) {
      throw new NotFoundException(`Unknown feature code ${dto.featureCode}`);
    }

    const updated = await this.prisma.featureSetting.upsert({
      where: {
        companyId_featureCode: {
          companyId,
          featureCode: dto.featureCode,
        },
      },
      update: { isEnabled: dto.isEnabled },
      create: {
        companyId,
        featureCode: dto.featureCode,
        featureKey: feature.key,
        isEnabled: dto.isEnabled,
      },
    });

    return {
      code: updated.featureCode,
      key: feature.key,
      isEnabled: updated.isEnabled,
    };
  }
}
