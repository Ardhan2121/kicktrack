import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import type { Request } from "express";

import { PrismaService } from "../prisma/prisma.service.js";
import { AppError } from "../common/errors/app-error.js";
import { userRoleSchema } from "@repo/contracts/enums/user-role";
import type { JwtPayload } from "../common/types/jwt-payload.js";
import { sessionExpired } from "./auth.errors.js";

@Injectable()
export class AuthJwtStrategy extends PassportStrategy(Strategy, "jwt") {
  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request): string | null => req.cookies?.access ?? null,
      ]),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>("JWT_ACCESS_SECRET"),
    });
  }

  async validate(payload: { sub?: unknown }): Promise<JwtPayload> {
    if (typeof payload?.sub !== "string") {
      throw sessionExpired();
    }
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });
    if (!user || !user.isActive) {
      throw new AppError("ACCOUNT_INACTIVE");
    }
    const role = userRoleSchema.safeParse(user.role);
    if (!role.success) {
      throw sessionExpired();
    }
    return {
      sub: user.id,
      name: user.name,
      email: user.email,
      role: role.data,
    };
  }
}
