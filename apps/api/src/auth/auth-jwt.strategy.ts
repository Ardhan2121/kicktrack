import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import type { Request } from "express";

import { PrismaService } from "../prisma/prisma.service.js";
import type { UserRole } from "@repo/contracts/enums/user-role";
import { userRoleSchema } from "@repo/contracts/enums/user-role";

export interface JwtPayload {
  sub: string;
  name: string;
  email: string;
  role: UserRole;
}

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
      throw new UnauthorizedException({
        code: "INVALID_CREDENTIALS",
        message: "Sesi berakhir. Silakan masuk kembali.",
      });
    }
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });
    if (!user || !user.isActive) {
      throw new UnauthorizedException({
        code: "ACCOUNT_INACTIVE",
        message: "Akun sudah nonaktif. Hubungi owner.",
      });
    }
    const role = userRoleSchema.safeParse(user.role);
    if (!role.success) {
      throw new UnauthorizedException({
        code: "INVALID_CREDENTIALS",
        message: "Sesi berakhir. Silakan masuk kembali.",
      });
    }
    return {
      sub: user.id,
      name: user.name,
      email: user.email,
      role: role.data,
    };
  }
}
