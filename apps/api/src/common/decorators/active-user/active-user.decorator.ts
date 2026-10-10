import { createParamDecorator, type ExecutionContext } from '@nestjs/common';

import type { JwtPayload } from '../../../auth/auth-jwt.strategy.js';

export const ActiveUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): JwtPayload => {
    const request = ctx.switchToHttp().getRequest();
    return request.user as JwtPayload;
  },
);
