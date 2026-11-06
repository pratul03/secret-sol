import { Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '@/core/prisma/prisma.service';
import { DomainEvent } from './domain-event.base';

@Injectable()
export class OutboxService {
  private readonly logger = new Logger(OutboxService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Persist a domain event into the outbox table.
   * Can accept a Prisma transaction client so the outbox write commits atomically with domain state changes.
   */
  async writeToOutbox(event: DomainEvent, tx?: Prisma.TransactionClient): Promise<void> {
    const client = tx || this.prisma;

    await client.outbox.create({
      data: {
        companyId: event.companyId,
        eventType: event.eventType,
        aggregateType: event.aggregateType,
        aggregateId: event.aggregateId,
        payload: event.payload as any,
        status: 'PENDING',
        processAfter: new Date(),
      },
    });
  }

  async getPendingEvents(limit = 50) {
    return this.prisma.outbox.findMany({
      where: {
        status: 'PENDING',
        processAfter: { lte: new Date() },
      },
      take: limit,
      orderBy: { createdAt: 'asc' },
    });
  }

  async markProcessed(id: string): Promise<void> {
    await this.prisma.outbox.update({
      where: { id },
      data: {
        status: 'PROCESSED',
        processedAt: new Date(),
      },
    });
  }

  async markFailed(id: string, errorMessage: string): Promise<void> {
    await this.prisma.outbox.update({
      where: { id },
      data: {
        status: 'FAILED',
        failedAt: new Date(),
        errorMessage,
      },
    });
  }

  async incrementAttempts(
    id: string,
    errorMessage?: string,
    retryDelaySeconds = 10,
  ): Promise<void> {
    const nextRetry = new Date(Date.now() + retryDelaySeconds * 1000);
    await this.prisma.outbox.update({
      where: { id },
      data: {
        attempts: { increment: 1 },
        errorMessage,
        processAfter: nextRetry,
      },
    });
  }
}
