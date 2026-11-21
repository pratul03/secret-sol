import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

export interface AuthUser {
  id?: string;
  userId: string;
  companyId: string;
  email: string;
  branchId?: string;
}

export const CurrentUser = createParamDecorator(
  (prop: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<Request & { user: any }>();
    const user = request.user;
    if (!user) return null;
    if (prop) {
      if (prop === 'id') return user.id || user.userId;
      return user[prop] !== undefined ? user[prop] : user.id || user.userId;
    }
    return user;
  },
);
