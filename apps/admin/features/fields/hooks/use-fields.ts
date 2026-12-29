"use client";

import useSWR from "swr";
import { fieldsDataSchema } from "@repo/contracts/fields";
import type { FieldsData } from "@repo/contracts/fields";

import { request } from "@/lib/api/client";

export function useFields(fallbackData?: FieldsData) {
  const { data, error, isLoading, mutate } = useSWR<FieldsData>(
    "/fields",
    (path) => request(path, fieldsDataSchema),
    { fallbackData },
  );

  return { fields: data, isLoading, isError: error, mutate };
}
