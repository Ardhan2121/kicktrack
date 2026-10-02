import { getFields } from "@/features/fields/data/fields";
import { PricingPage } from "@/features/pricing/components/pricing-page";
import { getPricing } from "@/features/pricing/data/pricing";

export default function PricingRoute() {
  return (
    <PricingPage initialPricing={getPricing()} fieldTypes={getFields().types} />
  );
}
