import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/core/prisma/prisma.service';

export interface AuditLogInput {
  companyId: string;
  actorId?: string;
  actorEmail?: string;
  action: string;
  entity: string;
  entityId: string;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
  diff?: Record<string, unknown> | null;
  ipAddress?: string;
  userAgent?: string;
  traceId?: string;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Log an audit trail entry. This method never throws — errors are caught and logged.
   */
  async log(entry: AuditLogInput): Promise<void> {
    try {
      const computedDiff =
        entry.diff ?? (entry.before && entry.after ? this.diff(entry.before, entry.after) : null);

      await this.prisma.auditLog.create({
        data: {
          companyId: entry.companyId,
          actorId: entry.actorId,
          actorEmail: entry.actorEmail,
          action: entry.action,
          entity: entry.entity,
          entityId: entry.entityId,
          before: (entry.before ?? undefined) as any,
          after: (entry.after ?? undefined) as any,
          diff: (computedDiff ?? undefined) as any,
          ipAddress: entry.ipAddress,
          userAgent: entry.userAgent,
          traceId: entry.traceId,
        },
      });
    } catch (err) {
      this.logger.error(
        `Failed to record audit log: ${(err as Error).message}`,
        (err as Error).stack,
      );
    }
  }

  /**
   * Compare two objects and return only keys that were added, removed, or changed.
   */
  diff(before: Record<string, unknown>, after: Record<string, unknown>): Record<string, unknown> {
    const changes: Record<string, { from: unknown; to: unknown }> = {};
    const allKeys = new Set([...Object.keys(before), ...Object.keys(after)]);

    for (const key of allKeys) {
      if (['updatedAt', 'version'].includes(key)) continue;

      const valBefore = before[key];
      const valAfter = after[key];

      if (JSON.stringify(valBefore) !== JSON.stringify(valAfter)) {
        changes[key] = { from: valBefore, to: valAfter };
      }
    }

    return changes;
  }
}
