import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { CompanyContextService } from './company-context.service';

interface AuthenticatedUser {
  userId?: string;
  id?: string;
  companyId?: string;
  branchId?: string;
}

@Injectable()
export class CompanyContextMiddleware implements NestMiddleware {
  constructor(private readonly companyContext: CompanyContextService) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const user = req.user as AuthenticatedUser | undefined;
    const headerCompanyId = req.headers['x-company-id'] as string | undefined;
    const headerBranchId = req.headers['x-branch-id'] as string | undefined;

    const companyId = user?.companyId || headerCompanyId || '';
    const userId = user?.userId || user?.id;
    const branchId = user?.branchId || headerBranchId;

    if (companyId) {
      (req as unknown as { companyId?: string }).companyId = companyId;
      this.companyContext.run({ companyId, userId, branchId }, () => next());
    } else {
      next();
    }
  }
}
