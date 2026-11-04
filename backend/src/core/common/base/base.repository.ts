import { PrismaService } from '@/core/prisma/prisma.service';

export abstract class BaseRepository {
  constructor(protected readonly prisma: PrismaService) {}

  /**
   * Soft-delete a record by setting deletedAt.
   */
  async softDelete(model: string, id: string, deletedBy?: string): Promise<void> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const delegate = (this.prisma as any)[model];
    if (!delegate) throw new Error(`Unknown Prisma model: ${model}`);
    await delegate.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        updatedBy: deletedBy,
      },
    });
  }

  /**
   * Restore a soft-deleted record.
   */
  async restore(model: string, id: string, restoredBy?: string): Promise<void> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const delegate = (this.prisma as any)[model];
    if (!delegate) throw new Error(`Unknown Prisma model: ${model}`);
    await delegate.update({
      where: { id },
      data: {
        deletedAt: null,
        updatedBy: restoredBy,
      },
    });
  }

  /**
   * Check if a record exists (not soft-deleted).
   */
  async exists(model: string, id: string, companyId: string): Promise<boolean> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const delegate = (this.prisma as any)[model];
    if (!delegate) throw new Error(`Unknown Prisma model: ${model}`);
    const count = await delegate.count({
      where: { id, companyId, deletedAt: null },
    });
    return count > 0;
  }

  /**
   * Find a record by ID (not soft-deleted).
   */
  async findById<T>(model: string, id: string, companyId: string): Promise<T | null> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const delegate = (this.prisma as any)[model];
    if (!delegate) throw new Error(`Unknown Prisma model: ${model}`);
    return delegate.findFirst({
      where: { id, companyId, deletedAt: null },
    }) as Promise<T | null>;
  }
}
