import { Injectable } from "@nestjs/common";
import type {
  CreateCustomerInput,
  Customer,
  CustomerQuery,
  CustomerStatusUpdate,
  UpdateCustomerInput,
} from "@repo/contracts/customers";
import { normalizePhoneTo62 } from "@repo/contracts/shared/phone";
import { Prisma } from "@prisma/client";

import { PrismaService } from "../prisma/prisma.service.js";
import { AppError } from "../common/errors/app-error.js";
import {
  historyInclude,
  toCustomer,
  type CustomerRow,
} from "./customers-mapper.js";

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: CustomerQuery): Promise<Customer[]> {
    const search = query.search?.trim() || undefined;
    const phoneVariant = search ? this.toPhoneSearchVariant(search) : "";
    const rows = await this.prisma.customer.findMany({
      where: {
        ...(query.isActive !== undefined
          ? { isActive: query.isActive === "true" }
          : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search } },
                { teamName: { contains: search } },
                ...(phoneVariant
                  ? [{ phone: { contains: phoneVariant } }]
                  : []),
              ],
            }
          : {}),
      },
      include: historyInclude,
      orderBy: { name: "asc" },
    });
    return rows.map((row) => toCustomer(row as CustomerRow));
  }

  async get(id: string): Promise<Customer> {
    const row = await this.prisma.customer.findUnique({
      where: { id },
      include: historyInclude,
    });
    if (!row) {
      throw new AppError("CUSTOMER_NOT_FOUND");
    }
    return toCustomer(row as CustomerRow);
  }

  async create(input: CreateCustomerInput): Promise<Customer> {
    const phone = normalizePhoneTo62(input.phone);
    await this.assertPhoneUnique(phone);
    try {
      const created = await this.prisma.customer.create({
        data: {
          name: input.name.trim(),
          phone,
          email: input.email,
          teamName: input.teamName.trim(),
          notes: input.notes.trim(),
        },
        include: historyInclude,
      });
      return toCustomer(created as CustomerRow);
    } catch (error) {
      this.rethrowIfPhoneConflict(error);
      throw error;
    }
  }

  async update(id: string, input: UpdateCustomerInput): Promise<Customer> {
    await this.ensureExists(id);
    const phone = normalizePhoneTo62(input.phone);
    await this.assertPhoneUnique(phone, id);
    try {
      const updated = await this.prisma.customer.update({
        where: { id },
        data: {
          name: input.name.trim(),
          phone,
          email: input.email,
          teamName: input.teamName.trim(),
          notes: input.notes.trim(),
        },
        include: historyInclude,
      });
      return toCustomer(updated as CustomerRow);
    } catch (error) {
      this.rethrowIfPhoneConflict(error);
      throw error;
    }
  }

  async updateStatus(
    id: string,
    input: CustomerStatusUpdate,
  ): Promise<Customer> {
    await this.ensureExists(id);
    const updated = await this.prisma.customer.update({
      where: { id },
      data: { isActive: input.isActive },
      include: historyInclude,
    });
    return toCustomer(updated as CustomerRow);
  }

  /** `0812…` → `812…` agar cocok dengan bentuk simpan `62…`. */
  private toPhoneSearchVariant(search: string): string {
    const digits = search.replace(/\D/g, "");
    if (digits.startsWith("0")) return digits.slice(1);
    return digits;
  }

  private async assertPhoneUnique(phone: string, excludeId?: string) {
    const found = await this.prisma.customer.findUnique({ where: { phone } });
    if (found && found.id !== excludeId) {
      throw this.phoneConflict();
    }
  }

  private rethrowIfPhoneConflict(error: unknown): void {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw this.phoneConflict();
    }
  }

  private phoneConflict(): AppError {
    return new AppError("CUSTOMER_PHONE_CONFLICT");
  }

  private async ensureExists(id: string) {
    const found = await this.prisma.customer.findUnique({ where: { id } });
    if (!found) {
      throw new AppError("CUSTOMER_NOT_FOUND");
    }
    return found;
  }
}
