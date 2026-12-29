"use client";

import { useState } from "react";
import { mutate as mutateCache } from "swr";

import { customerSchema } from "@repo/contracts/customers";
import type { CustomerFormValues } from "@repo/contracts/customers";

import { request } from "@/lib/api/client";

const CUSTOMERS_KEY = "/customers";

export function useCustomerMutations() {
  const [isMutating, setIsMutating] = useState(false);

  async function saveCustomer(
    id: string | undefined,
    input: CustomerFormValues,
  ) {
    setIsMutating(true);
    try {
      const result =
        id === undefined
          ? await request(CUSTOMERS_KEY, customerSchema, {
              method: "POST",
              body: JSON.stringify(input),
            })
          : await request(`${CUSTOMERS_KEY}/${id}`, customerSchema, {
              method: "PATCH",
              body: JSON.stringify(input),
            });
      await mutateCache(CUSTOMERS_KEY);
      if (id !== undefined) await mutateCache(`${CUSTOMERS_KEY}/${id}`);
      return result;
    } finally {
      setIsMutating(false);
    }
  }

  async function changeStatus(id: string, isActive: boolean) {
    setIsMutating(true);
    try {
      const result = await request(
        `${CUSTOMERS_KEY}/${id}/status`,
        customerSchema,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive }),
        },
      );
      await mutateCache(CUSTOMERS_KEY);
      await mutateCache(`${CUSTOMERS_KEY}/${id}`);
      return result;
    } finally {
      setIsMutating(false);
    }
  }

  return { saveCustomer, changeStatus, isMutating };
}
