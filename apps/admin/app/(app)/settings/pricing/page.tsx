import { fieldsDataSchema } from "@repo/contracts/fields";
import { pricingDataSchema } from "@repo/contracts/pricing";

import { PricingPage } from "@/features/pricing/components/pricing-page";
import { requestServer } from "@/lib/api/server";
import { requirePagePermission } from "@/lib/auth/page-guard";

export default async function PricingRoute() {
  await requirePagePermission("pricing.manage");
  const [initialPricing, fields] = await Promise.all([
    requestServer("/pricing-slots", pricingDataSchema),
    requestServer("/fields", fieldsDataSchema),
  ]);

  return (
    <PricingPage initialPricing={initialPricing} fieldTypes={fields.types} />
  );
}
