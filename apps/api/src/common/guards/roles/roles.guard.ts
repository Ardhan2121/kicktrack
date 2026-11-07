import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ERROR_CATALOG } from '@repo/contracts/base/error';
import type { UserRole } from '@repo/contracts/enums/user-role';

import type { JwtPayload } from '../../../auth/auth-jwt.strategy.js';
import { AppError } from '../../errors/app-error.js';
import { ROLES_KEY } from '../../decorators/roles/roles.decorator.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!required || required.length === 0) return true;
    const user = context.switchToHttp().getRequest().user as
      | JwtPayload
      | undefined;
    if (!user) {
      throw new AppError(
        "INVALID_CREDENTIALS",
        ERROR_CATALOG.UNAUTHORIZED.message,
      );
    }
    if (!required.includes(user.role)) {
      throw new AppError("FORBIDDEN");
    }
    return true;
  }
}
