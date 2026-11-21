import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { CompanyContextService } from './company-context.service';

interface AuthenticatedUser {
  userId?: string;
  id?: string;
  companyId?: string;
  branchId?: string;
}

function parseTokenPayload(
  token: string,
): { companyId?: string; sub?: string; branchId?: string } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    return JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
  } catch {
    return null;
  }
}

@Injectable()
export class CompanyContextMiddleware implements NestMiddleware {
  constructor(private readonly companyContext: CompanyContextService) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const user = req.user as AuthenticatedUser | undefined;
    const headerCompanyId = req.headers['x-company-id'] as string | undefined;
    const headerBranchId = req.headers['x-branch-id'] as string | undefined;

    let companyId = user?.companyId || headerCompanyId;
    let userId = user?.userId || user?.id;
    let branchId = user?.branchId || headerBranchId;

    if (!companyId) {
      let rawToken: string | undefined;
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        rawToken = authHeader.substring(7);
      } else if (req.cookies && (req.cookies as Record<string, string>)['access_token']) {
        rawToken = (req.cookies as Record<string, string>)['access_token'];
      }

      if (rawToken) {
        const decoded = parseTokenPayload(rawToken);
        if (decoded?.companyId) {
          companyId = decoded.companyId;
          userId = userId || decoded.sub;
          branchId = branchId || decoded.branchId;
        }
      }
    }

    if (companyId) {
      (req as unknown as { companyId?: string }).companyId = companyId;
      this.companyContext.run({ companyId, userId, branchId }, () => next());
    } else {
      next();
    }
  }
}
