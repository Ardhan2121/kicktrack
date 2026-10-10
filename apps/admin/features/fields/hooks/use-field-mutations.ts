"use client";

import { useState } from "react";
import { mutate as mutateCache } from "swr";
import type {
  CreateFieldTypeInput,
  CreateFieldUnitInput,
  FieldType,
  FieldUnit,
} from "@repo/contracts/fields";

import { request } from "@/lib/api/client";

const FIELDS_KEY = "/fields";

export function useFieldMutations() {
  const [isMutating, setIsMutating] = useState(false);

  async function saveType(id: string | undefined, input: CreateFieldTypeInput) {
    setIsMutating(true);
    try {
      const result =
        id === undefined
          ? await request<FieldType>("/field-types", {
              method: "POST",
              body: JSON.stringify(input),
            })
          : await request<FieldType>(`/field-types/${id}`, {
              method: "PATCH",
              body: JSON.stringify(input),
            });
      await mutateCache(FIELDS_KEY);
      return result;
    } finally {
      setIsMutating(false);
    }
  }

  async function saveUnit(id: string | undefined, input: CreateFieldUnitInput) {
    setIsMutating(true);
    try {
      const result =
        id === undefined
          ? await request<FieldUnit>("/field-units", {
              method: "POST",
              body: JSON.stringify(input),
            })
          : await request<FieldUnit>(`/field-units/${id}`, {
              method: "PATCH",
              body: JSON.stringify(input),
            });
      await mutateCache(FIELDS_KEY);
      return result;
    } finally {
      setIsMutating(false);
    }
  }

  async function changeStatus(
    kind: "type" | "unit",
    id: string,
    isActive: boolean,
  ) {
    setIsMutating(true);
    try {
      const base = kind === "type" ? "/field-types" : "/field-units";
      const result = await request<FieldType | FieldUnit>(
        `${base}/${id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive }),
        },
      );
      await mutateCache(FIELDS_KEY);
      return result;
    } finally {
      setIsMutating(false);
    }
  }

  return { saveType, saveUnit, changeStatus, isMutating };
}
