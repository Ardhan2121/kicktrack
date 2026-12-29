"use client";

import { useState } from "react";
import { mutate as mutateCache } from "swr";
import { fieldTypeSchema, fieldUnitSchema } from "@repo/contracts/fields";
import type {
  CreateFieldTypeInput,
  CreateFieldUnitInput,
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
          ? await request("/field-types", fieldTypeSchema, {
              method: "POST",
              body: JSON.stringify(input),
            })
          : await request(`/field-types/${id}`, fieldTypeSchema, {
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
          ? await request("/field-units", fieldUnitSchema, {
              method: "POST",
              body: JSON.stringify(input),
            })
          : await request(`/field-units/${id}`, fieldUnitSchema, {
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
      const result =
        kind === "type"
          ? await request(`/field-types/${id}/status`, fieldTypeSchema, {
              method: "PATCH",
              body: JSON.stringify({ isActive }),
            })
          : await request(`/field-units/${id}/status`, fieldUnitSchema, {
              method: "PATCH",
              body: JSON.stringify({ isActive }),
            });
      await mutateCache(FIELDS_KEY);
      return result;
    } finally {
      setIsMutating(false);
    }
  }

  return { saveType, saveUnit, changeStatus, isMutating };
}
