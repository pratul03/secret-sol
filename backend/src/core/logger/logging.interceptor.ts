import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { uuidv7 } from 'uuidv7';
import { Request, Response } from 'express';
import { AppLogger } from './logger.service';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly logger: AppLogger) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const ctx = context.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();

    const traceId = (req.headers['x-trace-id'] as string) ?? uuidv7();
    const { method, url } = req;
    const startTime = Date.now();

    // Attach traceId to request for downstream use
    (req as Request & { traceId: string }).traceId = traceId;
    res.setHeader('x-trace-id', traceId);

    this.logger.log(`[START] ${method} ${url} traceId=${traceId}`, 'HTTP');

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - startTime;
          const { statusCode } = res;
          this.logger.log(
            `[END] ${method} ${url} ${statusCode} ${duration}ms traceId=${traceId}`,
            'HTTP',
          );
        },
        error: (err: Error) => {
          const duration = Date.now() - startTime;
          this.logger.error(
            `[END] ${method} ${url} ERROR ${duration}ms traceId=${traceId}`,
            err.stack,
            'HTTP',
          );
        },
      }),
    );
  }
}
