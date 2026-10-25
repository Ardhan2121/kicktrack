"use client";

import useSWR from "swr";

import { transactionsSchema } from "@repo/contracts/transactions";
import type { Transaction } from "@repo/contracts/transactions";

import { request } from "@/lib/api/client";

export function useTransactions(fallbackData?: Transaction[]) {
  const { data, error, isLoading, mutate } = useSWR<Transaction[]>(
    "/transactions",
    (path) => request(path, transactionsSchema),
    { fallbackData },
  );

  return { transactions: data, isLoading, isError: error, mutate };
}
