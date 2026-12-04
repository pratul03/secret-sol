import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { NotFoundException } from '@nestjs/common';
import { CompanyService } from './company.service';

describe('CompanyService (solERP Horizon Branding & Modules)', () => {
  const mockPrisma = {
    company: {
      findUnique: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      update: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
    },
    branch: {
      findMany: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      findFirst: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      create: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
    },
    featureSetting: {
      findMany: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      upsert: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
    },
  };

  let service: CompanyService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new CompanyService(mockPrisma as never);
  });

  it('returns default solERP Horizon branding when no custom theme is saved', async () => {
    mockPrisma.company.findUnique.mockResolvedValue({
      id: 'comp-1',
      name: 'Acme Corp',
      slug: 'acme-corp',
      logoUrl: null,
      customFields: {},
    });

    const branding = await service.getBranding('comp-1');
    expect(branding.theme.brandName).toBe('solERP');
    expect(branding.theme.preset).toBe('horizon');
    expect(branding.theme.primary).toBe('#dc471a');
  });

  it('updates theme preferences in customFields', async () => {
    mockPrisma.company.findUnique.mockResolvedValue({
      id: 'comp-1',
      logoUrl: null,
      customFields: {},
    });
    mockPrisma.company.update.mockResolvedValue({
      id: 'comp-1',
      name: 'Acme Corp',
      slug: 'acme-corp',
      logoUrl: null,
      customFields: { theme: { mode: 'dark' } },
    });

    const updated = await service.updatePreferences('comp-1', { mode: 'dark' });
    expect(updated.theme.mode).toBe('dark');
    expect(mockPrisma.company.update).toHaveBeenCalledTimes(1);
  });

  it('throws NotFoundException when toggling unknown feature code', async () => {
    await expect(
      service.toggleModule('comp-1', { featureCode: 99999, isEnabled: false }),
    ).rejects.toThrow(NotFoundException);
  });
});
