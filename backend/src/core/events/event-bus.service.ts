import { Injectable, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Prisma } from '@prisma/client';
import { DomainEvent } from './domain-event.base';
import { OutboxService } from './outbox.service';

@Injectable()
export class EventBusService {
  private readonly logger = new Logger(EventBusService.name);

  constructor(
    private readonly eventEmitter: EventEmitter2,
    private readonly outboxService: OutboxService,
  ) {}

  /**
   * Emit an in-process local event and write it to the outbox for background processors.
   * If a transaction client is passed, the outbox record commits with the transaction.
   */
  async emit<T = Record<string, unknown>>(
    event: DomainEvent<T>,
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    // 1. Write to outbox (guaranteed delivery)
    await this.outboxService.writeToOutbox(event as DomainEvent, tx);

    // 2. Emit in-memory event immediately
    this.emitLocal(event);
  }

  /**
   * Emit an in-process event only, without persisting to Outbox.
   * Useful for transient events, telemetry, UI signals.
   */
  emitLocal<T = Record<string, unknown>>(event: DomainEvent<T>): void {
    try {
      this.eventEmitter.emit(event.eventType, event);
    } catch (err) {
      this.logger.error(`Error emitting event ${event.eventType}: ${(err as Error).message}`);
    }
  }
}
