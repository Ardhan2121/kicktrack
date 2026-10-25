"use client";

import { useState } from "react";
import { mutate as mutateCache } from "swr";

import { employeeSchema } from "@repo/contracts/employees";
import type {
  CreateEmployeeInput,
  UpdateEmployeeInput,
} from "@repo/contracts/employees";

import { request } from "@/lib/api/client";

const EMPLOYEES_KEY = "/employees";

export function useEmployeeMutations() {
  const [isMutating, setIsMutating] = useState(false);

  async function saveEmployee(
    id: string | undefined,
    input: CreateEmployeeInput | UpdateEmployeeInput,
  ) {
    setIsMutating(true);
    try {
      const result =
        id === undefined
          ? await request(EMPLOYEES_KEY, employeeSchema, {
              method: "POST",
              body: JSON.stringify(input),
            })
          : await request(`${EMPLOYEES_KEY}/${id}`, employeeSchema, {
              method: "PATCH",
              body: JSON.stringify(input),
            });
      await mutateCache(EMPLOYEES_KEY);
      return result;
    } finally {
      setIsMutating(false);
    }
  }

  async function changeStatus(id: string, isActive: boolean) {
    setIsMutating(true);
    try {
      const result = await request(
        `${EMPLOYEES_KEY}/${id}/status`,
        employeeSchema,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive }),
        },
      );
      await mutateCache(EMPLOYEES_KEY);
      return result;
    } finally {
      setIsMutating(false);
    }
  }

  return { saveEmployee, changeStatus, isMutating };
}
