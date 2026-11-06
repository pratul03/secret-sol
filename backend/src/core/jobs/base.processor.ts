import { Logger } from '@nestjs/common';

export interface BaseJobData<T = Record<string, unknown>> {
  id?: string;
  name?: string;
  data: T;
}

export abstract class BaseProcessor<T = Record<string, unknown>> {
  protected abstract readonly logger: Logger;
  protected abstract readonly queueName: string;

  /**
   * Subclasses must implement the actual unit of work.
   */
  abstract handle(data: T): Promise<void>;

  /**
   * Execute with error handling, timing metrics, and structured logging.
   */
  async execute(job: BaseJobData<T>): Promise<void> {
    const start = Date.now();
    const jobName = job.name || 'anonymous_job';
    this.logger.log(`[START] Queue: ${this.queueName} | Job: ${jobName} (${job.id ?? 'no-id'})`);

    try {
      await this.handle(job.data);
      const duration = Date.now() - start;
      this.logger.log(
        `[SUCCESS] Queue: ${this.queueName} | Job: ${jobName} | Duration: ${duration}ms`,
      );
    } catch (err) {
      const duration = Date.now() - start;
      this.logger.error(
        `[FAILED] Queue: ${this.queueName} | Job: ${jobName} | Duration: ${duration}ms | Error: ${(err as Error).message}`,
        (err as Error).stack,
      );
      throw err;
    }
  }
}
