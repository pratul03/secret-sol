export abstract class DomainEvent<T = Record<string, unknown>> {
  abstract readonly eventType: string;
  abstract readonly aggregateType: string;
  abstract readonly aggregateId: string;

  readonly occurredAt: Date;

  constructor(
    public readonly companyId: string,
    public readonly payload: T,
    occurredAt?: Date,
  ) {
    this.occurredAt = occurredAt ?? new Date();
  }
}

export class GenericDomainEvent<T = Record<string, unknown>> extends DomainEvent<T> {
  readonly eventType: string;
  readonly aggregateType: string;
  readonly aggregateId: string;

  constructor(params: {
    eventType: string;
    aggregateType: string;
    aggregateId: string;
    companyId: string;
    payload: T;
    occurredAt?: Date;
  }) {
    super(params.companyId, params.payload, params.occurredAt);
    this.eventType = params.eventType;
    this.aggregateType = params.aggregateType;
    this.aggregateId = params.aggregateId;
  }
}
