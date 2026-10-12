import type { FieldsData } from "@repo/contracts/fields";
import type { PricingData } from "@repo/contracts/pricing";

import { requestServer } from "@/lib/api/server";
import { PricingPage } from "@/features/pricing/components/pricing-page";
import { getFields } from "@/features/fields/data/fields";
import { getPricing } from "@/features/pricing/data/pricing";

export default async function PricingRoute() {
  let initialPricing = getPricing();
  try {
    initialPricing = await requestServer<PricingData>("/pricing-rules");
  } catch {
    // Fallback mock saat API mati; dibersihkan di Fase 6.
  }

  let fieldTypes = getFields().types;
  try {
    const fields = await requestServer<FieldsData>("/fields");
    fieldTypes = fields.types;
  } catch {
    // Fallback mock saat API mati; dibersihkan di Fase 6.
  }

  return <PricingPage initialPricing={initialPricing} fieldTypes={fieldTypes} />;
}
