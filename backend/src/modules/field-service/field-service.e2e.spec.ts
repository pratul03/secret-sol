import { describe, it, expect, beforeAll, afterAll, jest } from '@jest/globals';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { PrismaService } from '@/core/prisma';
import { CompanyContextService } from '@/core/company';
import { FieldServiceController } from './field-service.controller';
import { FieldServiceService } from './field-service.service';

describe('FieldServiceController (E2E)', () => {
  let app: INestApplication;

  const mockPrisma = {
    workspaceRecord: {
      findMany: jest.fn<(...args: unknown[]) => Promise<unknown>>().mockResolvedValue([
        {
          id: 'wo-1',
          code: 'WO-1101',
          title: 'Chiller seal replacement',
          owner: 'Arjun Das',
          meta: 'Hyderabad',
          status: 'COMPLETED',
        },
      ]),
      count: jest.fn<(...args: unknown[]) => Promise<unknown>>().mockResolvedValue(1),
      create: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      findFirst: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      update: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
    },
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [FieldServiceController],
      providers: [
        FieldServiceService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: CompanyContextService, useValue: { getCompanyId: () => 'comp-1' } },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1/field-service/work-orders returns work orders', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/field-service/work-orders')
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0].code).toBe('WO-1101');
  });

  it('GET /api/v1/field-service/sla returns SLA summary', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/field-service/sla')
      .expect(200);

    expect(res.body.totalVisits).toBe(1);
    expect(res.body.slaCompliancePct).toBe(100);
  });
});
