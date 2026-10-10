import type { ExecutionContext } from "@nestjs/common";
import { ForbiddenException, UnauthorizedException } from "@nestjs/common";
import type { Reflector } from "@nestjs/core";
import { describe, expect, it, vi } from "vitest";

import type { JwtPayload } from "../../../auth/auth-jwt.strategy.js";
import { ROLES_KEY } from "../../decorators/roles/roles.decorator.js";
import { RolesGuard } from "./roles.guard.js";

function mockContext(user?: JwtPayload): ExecutionContext {
  const handler = function handler() {};
  const clazz = class Clazz {};
  return {
    getHandler: () => handler,
    getClass: () => clazz,
    switchToHttp: () => ({
      getRequest: () => ({ user }),
    }),
  } as unknown as ExecutionContext;
}

function mockReflector(required: string[] | undefined): Reflector {
  return {
    getAllAndOverride: vi.fn(
      (key: unknown) => (key === ROLES_KEY ? required : undefined),
    ),
  } as unknown as Reflector;
}

describe("RolesGuard", () => {
  const owner: JwtPayload = {
    sub: "u1",
    name: "Owner",
    email: "owner@kicktrack.id",
    role: "owner",
  };
  const employee: JwtPayload = {
    sub: "u2",
    name: "Karyawan",
    email: "emp@kicktrack.id",
    role: "employee",
  };

  it("lolos tanpa metadata @Roles", () => {
    expect(
      new RolesGuard(mockReflector(undefined)).canActivate(mockContext()),
    ).toBe(true);
  });

  it("owner lolos @Roles('owner')", () => {
    expect(
      new RolesGuard(mockReflector(["owner"])).canActivate(
        mockContext(owner),
      ),
    ).toBe(true);
  });

  it("employee ditolak @Roles('owner') dengan code FORBIDDEN", () => {
    try {
      new RolesGuard(mockReflector(["owner"])).canActivate(
        mockContext(employee),
      );
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(ForbiddenException);
      const res = (error as ForbiddenException).getResponse() as {
        code?: string;
      };
      expect(res.code).toBe("FORBIDDEN");
    }
  });

  it("tanpa user → 401 INVALID_CREDENTIALS", () => {
    try {
      new RolesGuard(mockReflector(["owner"])).canActivate(
        mockContext(undefined),
      );
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(UnauthorizedException);
      const res = (error as UnauthorizedException).getResponse() as {
        code?: string;
      };
      expect(res.code).toBe("INVALID_CREDENTIALS");
    }
  });
});
