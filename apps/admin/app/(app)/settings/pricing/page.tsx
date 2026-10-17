import type { FieldsData } from "@repo/contracts/fields";
import type { PricingData } from "@repo/contracts/pricing";

import { PricingPage } from "@/features/pricing/components/pricing-page";
import { requestServer } from "@/lib/api/server";

export default async function PricingRoute() {
  const [initialPricing, fields] = await Promise.all([
    requestServer<PricingData>("/pricing-rules"),
    requestServer<FieldsData>("/fields"),
  ]);

  return (
    <PricingPage initialPricing={initialPricing} fieldTypes={fields.types} />
  );
}
