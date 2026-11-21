import { Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'async_hooks';

export interface CompanyStore {
  companyId: string;
  branchId?: string;
  userId?: string;
}

@Injectable()
export class CompanyContextService {
  private readonly als = new AsyncLocalStorage<CompanyStore>();

  /**
   * Run a callback within a company context scope.
   */
  run<R>(store: CompanyStore, callback: () => R): R {
    return this.als.run(store, callback);
  }

  /**
   * Get the current store from ALS.
   */
  getStore(): CompanyStore | undefined {
    return this.als.getStore();
  }

  /**
   * Get the active company ID. Returns empty string if not in context instead of throwing.
   */
  getCompanyId(required = false): string {
    const store = this.als.getStore();
    if (!store?.companyId) {
      if (required) {
        throw new Error('CompanyContextService: companyId is not available in the current context');
      }
      return '';
    }
    return store.companyId;
  }

  /**
   * Get the active branch ID if set.
   */
  getBranchId(): string | undefined {
    return this.als.getStore()?.branchId;
  }

  /**
   * Get the current user ID if set.
   */
  getUserId(): string | undefined {
    return this.als.getStore()?.userId;
  }
}
