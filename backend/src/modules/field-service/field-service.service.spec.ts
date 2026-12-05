import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { FieldServiceService } from './field-service.service';

describe('FieldServiceService', () => {
  const mockPrisma = {
    workspaceRecord: {
      findMany: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      count: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      create: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      findFirst: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      update: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
    },
  };

  let service: FieldServiceService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new FieldServiceService(mockPrisma as never);
  });

  it('lists field service work orders from PostgreSQL', async () => {
    mockPrisma.workspaceRecord.findMany.mockResolvedValue([
      {
        id: 'wo-1',
        code: 'WO-1101',
        title: 'Chiller seal replacement',
        owner: 'Arjun Das',
        status: 'IN_PROGRESS',
      },
    ]);

    const orders = await service.listWorkOrders('comp-1');
    expect(orders).toHaveLength(1);
    expect(orders[0].code).toBe('WO-1101');
  });

  it('computes SLA summary from work order statuses', async () => {
    mockPrisma.workspaceRecord.findMany.mockResolvedValue([
      { status: 'COMPLETED' },
      { status: 'COMPLETED' },
      { status: 'IN_PROGRESS' },
      { status: 'SCHEDULED' },
    ]);

    const sla = await service.getSlaSummary('comp-1');
    expect(sla.totalVisits).toBe(4);
    expect(sla.completed).toBe(2);
    expect(sla.slaCompliancePct).toBe(50);
  });
});
