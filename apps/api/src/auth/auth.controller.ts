import { Body, Controller, Get, Patch, Post, Req, Res } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  changePasswordRequestSchema,
  loginRequestSchema,
  type ChangePasswordRequest,
  type LoginRequest,
} from "@repo/contracts/auth";
import type { Request, Response } from "express";

import { ActiveUser } from "../common/decorators/active-user/active-user.decorator.js";
import { Public } from "../common/decorators/public/public.decorator.js";
import { ZodValidationPipe } from "../common/pipes/zod-validation/zod-validation.pipe.js";
import { ACCESS_TTL, REFRESH_TTL } from "./auth.constants.js";
import type { JwtPayload } from "../common/types/jwt-payload.js";
import { parseTtlToMs } from "./auth.utils.js";
import { AuthService } from "./auth.service.js";

@Controller("auth")
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {}

  @Public()
  @Post("login")
  async login(
    @Body(new ZodValidationPipe(loginRequestSchema)) body: LoginRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    const session = await this.auth.login(body.email, body.password);
    this.setSessionCookies(res, session.accessToken, session.refreshToken);
    return { user: session.user };
  }

  @Public()
  @Post("refresh")
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const session = await this.auth.refresh(req.cookies?.refresh);
    this.setSessionCookies(res, session.accessToken, session.refreshToken);
    return { user: session.user };
  }

  @Public()
  @Post("logout")
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(req.cookies?.refresh);
    res.clearCookie("access");
    res.clearCookie("refresh", { path: "/auth" });
    return { ok: true };
  }

  @Patch("password")
  async changePassword(
    @Req() req: Request,
    @ActiveUser() user: JwtPayload,
    @Body(new ZodValidationPipe(changePasswordRequestSchema))
    body: ChangePasswordRequest,
  ) {
    await this.auth.changePassword(
      user.sub,
      body.currentPassword,
      body.newPassword,
      req.cookies?.refresh,
    );
    return { ok: true };
  }

  @Get("me")
  me(@ActiveUser() user: JwtPayload) {
    return {
      user: {
        id: user.sub,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  private setSessionCookies(
    res: Response,
    accessToken: string,
    refreshToken: string,
  ) {
    const secure = this.config.get<string>("NODE_ENV") === "production";
    const base = { httpOnly: true, sameSite: "lax" as const, secure };
    res.cookie("access", accessToken, {
      ...base,
      maxAge: parseTtlToMs(
        this.config.get<string>("JWT_ACCESS_TTL") ?? ACCESS_TTL.fallback,
        ACCESS_TTL.fallbackMs,
      ),
    });
    res.cookie("refresh", refreshToken, {
      ...base,
      path: "/auth",
      maxAge: parseTtlToMs(
        this.config.get<string>("JWT_REFRESH_TTL") ?? REFRESH_TTL.fallback,
        REFRESH_TTL.fallbackMs,
      ),
    });
  }
}
