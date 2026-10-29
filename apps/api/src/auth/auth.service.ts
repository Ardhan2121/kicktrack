import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { userRoleSchema } from "@repo/contracts/enums/user-role";
import type { UserRole } from "@repo/contracts/enums/user-role";
import bcrypt from "bcrypt";
import { randomBytes } from "node:crypto";

import { PrismaService } from "../prisma/prisma.service.js";
import { parseTtlToMs, sha256Hex } from "./auth.utils.js";

interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

const invalidCredentials = () =>
  new UnauthorizedException({
    code: "INVALID_CREDENTIALS",
    message: "Email atau kata sandi salah.",
  });

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    const passwordOk = user
      ? await bcrypt.compare(password, user.passwordHash)
      : false;
    if (!user || !passwordOk) throw invalidCredentials();
    if (!user.isActive) {
      throw new ForbiddenException({
        code: "ACCOUNT_INACTIVE",
        message: "Akun sudah nonaktif. Hubungi owner.",
      });
    }
    if (!userRoleSchema.safeParse(user.role).success) {
      throw invalidCredentials();
    }
    const role = userRoleSchema.parse(user.role);
    return this.issueSession({ ...user, role });
  }

  async refresh(presentedToken: string | undefined) {
    if (!presentedToken) {
      throw new UnauthorizedException({
        code: "INVALID_CREDENTIALS",
        message: "Sesi berakhir. Silakan masuk kembali.",
      });
    }
    const record = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: sha256Hex(presentedToken) },
      include: { user: true },
    });
    if (
      !record ||
      record.revokedAt !== null ||
      record.expiresAt.getTime() <= Date.now() ||
      !record.user.isActive
    ) {
      throw new UnauthorizedException({
        code: "INVALID_CREDENTIALS",
        message: "Sesi berakhir. Silakan masuk kembali.",
      });
    }
    await this.prisma.refreshToken.update({
      where: { id: record.id },
      data: { revokedAt: new Date() },
    });
    const role = userRoleSchema.safeParse(record.user.role);
    if (!role.success) {
      throw new UnauthorizedException({
        code: "INVALID_CREDENTIALS",
        message: "Sesi berakhir. Silakan masuk kembali.",
      });
    }
    return this.issueSession({ ...record.user, role: role.data });
  }

  async logout(presentedToken: string | undefined): Promise<void> {
    if (!presentedToken) return;
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: sha256Hex(presentedToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  /**
   * Ganti kata sandi milik user sendiri.
   * Identitas "perangkat ini" = refresh token yang dipresentasikan di
   * cookie request ini: satu browser sesi = satu baris refresh token.
   */
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
    presentedRefreshToken: string | undefined,
  ): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user || !user.isActive) {
      throw new UnauthorizedException({
        code: "INVALID_CREDENTIALS",
        message: "Sesi berakhir. Silakan masuk kembali.",
      });
    }
    const currentOk = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!currentOk) {
      throw new UnauthorizedException({
        code: "INVALID_CURRENT_PASSWORD",
        message: "Kata sandi lama tidak sesuai.",
      });
    }
    const saltRounds = Number(
      this.config.get<string>("BCRYPT_SALT_ROUNDS") ?? 10,
    );
    const passwordHash = await bcrypt.hash(newPassword, saltRounds);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    // Revoke semua refresh token milik user KECUALI sesi perangkat ini,
    // sehingga perangkat lain harus login ulang; perangkat ini tetap login.
    await this.prisma.refreshToken.updateMany({
      where: {
        userId: user.id,
        revokedAt: null,
        ...(presentedRefreshToken
          ? { tokenHash: { not: sha256Hex(presentedRefreshToken) } }
          : {}),
      },
      data: { revokedAt: new Date() },
    });
  }

  private async issueSession(user: SessionUser) {
    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
    const refreshToken = randomBytes(32).toString("hex");
    const refreshTtlMs = parseTtlToMs(
      this.config.get<string>("JWT_REFRESH_TTL") ?? "7d",
      7 * 86_400_000,
    );
    await this.prisma.refreshToken.create({
      data: {
        tokenHash: sha256Hex(refreshToken),
        userId: user.id,
        expiresAt: new Date(Date.now() + refreshTtlMs),
      },
    });
    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }
}
