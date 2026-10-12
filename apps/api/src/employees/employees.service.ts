import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type {
  CreateEmployeeInput,
  Employee,
  EmployeeStatusUpdate,
  UpdateEmployeeInput,
} from "@repo/contracts/employees";
import { Prisma } from "@prisma/client";
import bcrypt from "bcrypt";

import { PrismaService } from "../prisma/prisma.service.js";

interface EmployeeRow {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: Date;
}

function toEmployee(row: EmployeeRow): Employee {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: "employee",
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
  };
}

@Injectable()
export class EmployeesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<Employee[]> {
    const rows = await this.prisma.user.findMany({
      where: { role: "employee" },
      orderBy: { createdAt: "desc" },
    });
    return rows.map(toEmployee);
  }

  async create(input: CreateEmployeeInput): Promise<Employee> {
    const email = input.email.trim().toLowerCase();
    await this.assertEmailUnique(email);
    const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS ?? 10);
    const passwordHash = await bcrypt.hash(input.password, saltRounds);
    try {
      const row = await this.prisma.user.create({
        data: { name: input.name, email, passwordHash, role: "employee" },
      });
      return toEmployee(row);
    } catch (error) {
      this.rethrowIfEmailConflict(error);
      throw error;
    }
  }

  async update(id: string, input: UpdateEmployeeInput): Promise<Employee> {
    const found = await this.ensureEmployee(id);
    const email = input.email.trim().toLowerCase();
    if (email !== found.email) {
      await this.assertEmailUnique(email);
    }
    try {
      const row = await this.prisma.user.update({
        where: { id },
        data: { name: input.name, email },
      });
      return toEmployee(row);
    } catch (error) {
      this.rethrowIfEmailConflict(error);
      throw error;
    }
  }

  async updateStatus(id: string, input: EmployeeStatusUpdate): Promise<Employee> {
    await this.ensureEmployee(id);
    const row = await this.prisma.user.update({
      where: { id },
      data: { isActive: input.isActive },
    });
    return toEmployee(row);
  }

  private async assertEmailUnique(email: string) {
    const found = await this.prisma.user.findUnique({ where: { email } });
    if (found) {
      throw this.emailConflict();
    }
  }

  private rethrowIfEmailConflict(error: unknown): void {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw this.emailConflict();
    }
  }

  private emailConflict(): ConflictException {
    return new ConflictException({
      code: "EMPLOYEE_EMAIL_CONFLICT",
      message: "Email sudah dipakai karyawan lain.",
    });
  }

  private async ensureEmployee(id: string) {
    const found = await this.prisma.user.findUnique({ where: { id } });
    if (!found || found.role !== "employee") {
      throw new NotFoundException({
        code: "EMPLOYEE_NOT_FOUND",
        message: "Karyawan tidak ditemukan.",
      });
    }
    return found;
  }
}
