import {
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import bcrypt from "bcrypt";
import { describe, expect, it, vi } from "vitest";

import type { PrismaService } from "../prisma/prisma.service.js";
import { EmployeesService } from "./employees.service.js";

function mockPrisma(overrides: { user?: Record<string, unknown> } = {}) {
  return {
    user: {
      findMany: vi.fn().mockResolvedValue([]),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      ...overrides.user,
    },
  } as unknown as PrismaService & {
    user: Record<string, ReturnType<typeof vi.fn>>;
  };
}

function codeOf(error: unknown) {
  return (error as { getResponse(): { code?: string } }).getResponse().code;
}

function employeeRow(overrides: Record<string, unknown> = {}) {
  return {
    id: "e1",
    name: "Nadia",
    email: "nadia@kicktrack.id",
    passwordHash: "hashed",
    role: "employee",
    isActive: true,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    ...overrides,
  };
}

const baseInput = { name: "Nadia", email: "Nadia@Kicktrack.id", password: "rahasia123" };

describe("EmployeesService", () => {
  it("list hanya memetakan user role employee tanpa passwordHash", async () => {
    const prisma = mockPrisma({
      user: { findMany: vi.fn().mockResolvedValue([employeeRow()]) },
    });
    const result = await new EmployeesService(prisma).list();
    expect(prisma.user.findMany).toHaveBeenCalledWith({
      where: { role: "employee" },
      orderBy: { createdAt: "desc" },
    });
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      id: "e1",
      name: "Nadia",
      email: "nadia@kicktrack.id",
      role: "employee",
      isActive: true,
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    expect(result[0]).not.toHaveProperty("passwordHash");
  });

  it("create menyimpan email lowercase + hash bcrypt + role employee", async () => {
    const create = vi.fn().mockImplementation(({ data }: { data: Record<string, string> }) =>
      Promise.resolve(employeeRow({ ...data, id: "e2" })),
    );
    const prisma = mockPrisma({
      user: { findUnique: vi.fn().mockResolvedValue(null), create },
    });
    const result = await new EmployeesService(prisma).create(baseInput);
    const saved = (create.mock.calls[0]?.[0] as {
      data: { email: string; role: string; passwordHash: string };
    }).data;
    expect(saved.email).toBe("nadia@kicktrack.id");
    expect(saved.role).toBe("employee");
    expect(await bcrypt.compare(baseInput.password, saved.passwordHash)).toBe(true);
    expect(result.email).toBe("nadia@kicktrack.id");
  });

  it("create menolak email duplikat dengan EMPLOYEE_EMAIL_CONFLICT", async () => {
    const prisma = mockPrisma({
      user: { findUnique: vi.fn().mockResolvedValue(employeeRow()) },
    });
    const task = new EmployeesService(prisma).create(baseInput);
    await expect(task).rejects.toBeInstanceOf(ConflictException);
    await expect(task.catch((e: unknown) => codeOf(e))).resolves.toBe(
      "EMPLOYEE_EMAIL_CONFLICT",
    );
  });

  it("create mengubah race P2002 menjadi konflik email", async () => {
    const prisma = mockPrisma({
      user: {
        findUnique: vi.fn().mockResolvedValue(null),
        create: vi.fn().mockRejectedValue(
          new Prisma.PrismaClientKnownRequestError("unique", {
            code: "P2002",
            clientVersion: "test",
          }),
        ),
      },
    });
    const task = new EmployeesService(prisma).create(baseInput);
    await expect(task).rejects.toBeInstanceOf(ConflictException);
    await expect(task.catch((e: unknown) => codeOf(e))).resolves.toBe(
      "EMPLOYEE_EMAIL_CONFLICT",
    );
  });

  it("update email sama tidak cek unik, email beda dicek", async () => {
    const prisma = mockPrisma({
      user: {
        findUnique: vi.fn().mockResolvedValue(employeeRow()),
        update: vi.fn().mockImplementation(({ data }: { data: Record<string, unknown> }) =>
          Promise.resolve(employeeRow({ ...data })),
        ),
      },
    });
    await new EmployeesService(prisma).update("e1", {
      name: "Nadia Baru",
      email: "nadia@kicktrack.id",
    });
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: "e1" },
      data: { name: "Nadia Baru", email: "nadia@kicktrack.id" },
    });
  });

  it("update ke email milik orang lain → konflik", async () => {
    const prisma = mockPrisma({
      user: {
        findUnique: vi
          .fn()
          .mockResolvedValueOnce(employeeRow())
          .mockResolvedValueOnce(employeeRow({ id: "e9" })),
      },
    });
    const task = new EmployeesService(prisma).update("e1", {
      name: "Nadia",
      email: "lain@kicktrack.id",
    });
    await expect(task).rejects.toBeInstanceOf(ConflictException);
    await expect(task.catch((e: unknown) => codeOf(e))).resolves.toBe(
      "EMPLOYEE_EMAIL_CONFLICT",
    );
  });

  it("update id tak ada atau bukan employee → EMPLOYEE_NOT_FOUND", async () => {
    const missing = mockPrisma({
      user: { findUnique: vi.fn().mockResolvedValue(null) },
    });
    const owner = mockPrisma({
      user: { findUnique: vi.fn().mockResolvedValue(employeeRow({ role: "owner" })) },
    });
    for (const prisma of [missing, owner]) {
      const task = new EmployeesService(prisma).update("x", {
        name: "N",
        email: "n@kicktrack.id",
      });
      await expect(task).rejects.toBeInstanceOf(NotFoundException);
      await expect(task.catch((e: unknown) => codeOf(e))).resolves.toBe(
        "EMPLOYEE_NOT_FOUND",
      );
    }
  });

  it("updateStatus mengubah isActive", async () => {
    const prisma = mockPrisma({
      user: {
        findUnique: vi.fn().mockResolvedValue(employeeRow()),
        update: vi.fn().mockResolvedValue(employeeRow({ isActive: false })),
      },
    });
    const result = await new EmployeesService(prisma).updateStatus("e1", {
      isActive: false,
    });
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: "e1" },
      data: { isActive: false },
    });
    expect(result.isActive).toBe(false);
  });
});
