import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '@/core/prisma/prisma.service';
import { OutboxProcessor } from '@/core/events/outbox.processor';

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly outboxProcessor: OutboxProcessor,
  ) {}

  /**
   * Process pending outbox events every minute.
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async handleOutboxPolling(): Promise<void> {
    try {
      const processed = await this.outboxProcessor.processBatch();
      if (processed > 0) {
        this.logger.debug(`Processed ${processed} outbox events`);
      }
    } catch (err: unknown) {
      const error = err as { code?: string; message?: string };
      if (error?.code === 'ECONNREFUSED') {
        this.logger.warn(
          'Outbox polling paused: database connection refused (PostgreSQL is offline)',
        );
      } else {
        this.logger.error(`Error in outbox polling cron: ${error?.message || String(err)}`);
      }
    }
  }

  /**
   * Clean up expired or revoked refresh tokens once a day at midnight.
   */
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleTokenCleanup(): Promise<void> {
    try {
      const result = await this.prisma.refreshToken.deleteMany({
        where: {
          OR: [{ expiresAt: { lt: new Date() } }, { revokedAt: { not: null } }],
        },
      });
      this.logger.log(`Cleaned up ${result.count} expired/revoked refresh tokens`);
    } catch (err: unknown) {
      const error = err as { code?: string; message?: string };
      if (error?.code === 'ECONNREFUSED') {
        this.logger.warn(
          'Token cleanup skipped: database connection refused (PostgreSQL is offline)',
        );
      } else {
        this.logger.error(`Error cleaning up expired tokens: ${error?.message || String(err)}`);
      }
    }
  }
}
