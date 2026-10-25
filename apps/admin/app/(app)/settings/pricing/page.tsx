import { fieldsDataSchema } from "@repo/contracts/fields";
import { pricingDataSchema } from "@repo/contracts/pricing";

import { PricingPage } from "@/features/pricing/components/pricing-page";
import { requestServer } from "@/lib/api/server";

export default async function PricingRoute() {
  const [initialPricing, fields] = await Promise.all([
    requestServer("/pricing-rules", pricingDataSchema),
    requestServer("/fields", fieldsDataSchema),
  ]);

  return (
    <PricingPage initialPricing={initialPricing} fieldTypes={fields.types} />
  );
}
