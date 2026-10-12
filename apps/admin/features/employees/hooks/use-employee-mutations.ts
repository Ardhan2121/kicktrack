"use client";

import { useState } from "react";
import { mutate as mutateCache } from "swr";

import type {
  CreateEmployeeInput,
  Employee,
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
          ? await request<Employee>(EMPLOYEES_KEY, {
              method: "POST",
              body: JSON.stringify(input),
            })
          : await request<Employee>(`${EMPLOYEES_KEY}/${id}`, {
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
      const result = await request<Employee>(`${EMPLOYEES_KEY}/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      });
      await mutateCache(EMPLOYEES_KEY);
      return result;
    } finally {
      setIsMutating(false);
    }
  }

  return { saveEmployee, changeStatus, isMutating };
}
