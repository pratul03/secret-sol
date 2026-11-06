import { Injectable, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { OutboxService } from './outbox.service';

@Injectable()
export class OutboxProcessor {
  private readonly logger = new Logger(OutboxProcessor.name);
  private isProcessing = false;

  constructor(
    private readonly outboxService: OutboxService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  /**
   * Process a batch of pending events.
   * Can be triggered on a schedule (cron) or via queue job.
   */
  async processBatch(): Promise<number> {
    if (this.isProcessing) {
      return 0; // Avoid overlapping runs
    }

    this.isProcessing = true;
    let processedCount = 0;

    try {
      const pendingEvents = await this.outboxService.getPendingEvents(50);

      for (const event of pendingEvents) {
        try {
          // Emit to listeners with full event payload
          await this.eventEmitter.emitAsync(event.eventType, {
            id: event.id,
            companyId: event.companyId,
            eventType: event.eventType,
            aggregateType: event.aggregateType,
            aggregateId: event.aggregateId,
            payload: event.payload,
            createdAt: event.createdAt,
          });

          await this.outboxService.markProcessed(event.id);
          processedCount++;
        } catch (err) {
          const errorMsg = (err as Error).message;
          this.logger.error(`Error processing outbox event ${event.id}: ${errorMsg}`);

          if (event.attempts + 1 >= event.maxAttempts) {
            await this.outboxService.markFailed(event.id, errorMsg);
          } else {
            // Exponential backoff: 5s, 25s, 125s...
            const delay = Math.pow(5, event.attempts + 1);
            await this.outboxService.incrementAttempts(event.id, errorMsg, delay);
          }
        }
      }
    } finally {
      this.isProcessing = false;
    }

    return processedCount;
  }
}
