import type { FieldsData } from "@repo/contracts/fields";

import { requestServer } from "@/lib/api/server";
import { FieldsPage } from "@/features/fields/components/fields-page";
import { getFields } from "@/features/fields/data/fields";

export default async function FieldsRoute() {
  let initialFields = getFields();
  try {
    initialFields = await requestServer<FieldsData>("/fields");
  } catch {
    // Fallback mock saat API mati; dibersihkan di Fase 6.
  }
  return <FieldsPage initialFields={initialFields} />;
}
