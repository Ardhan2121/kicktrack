import { pricingDataSchema, type PricingData } from "@repo/contracts/pricing";

const pricing = pricingDataSchema.parse({
  rules: [
    {
      id: "price-a-weekday-morning",
      fieldTypeId: "type-a",
      days: [1, 2, 3, 4, 5],
      startTime: "08:00",
      endTime: "15:00",
      pricePerSession: 50_000,
      isActive: true,
    },
    {
      id: "price-a-weekday-afternoon",
      fieldTypeId: "type-a",
      days: [1, 2, 3, 4, 5],
      startTime: "15:00",
      endTime: "18:00",
      pricePerSession: 75_000,
      isActive: true,
    },
    {
      id: "price-a-weekday-night",
      fieldTypeId: "type-a",
      days: [1, 2, 3, 4, 5],
      startTime: "18:00",
      endTime: "23:00",
      pricePerSession: 90_000,
      isActive: true,
    },
    {
      id: "price-a-weekend",
      fieldTypeId: "type-a",
      days: [6, 7],
      startTime: "08:00",
      endTime: "23:00",
      pricePerSession: 110_000,
      isActive: true,
    },
    {
      id: "price-a-old-afternoon",
      fieldTypeId: "type-a",
      days: [1, 2, 3, 4, 5],
      startTime: "15:00",
      endTime: "18:00",
      pricePerSession: 65_000,
      isActive: false,
    },
    {
      id: "price-b-weekday-day",
      fieldTypeId: "type-b",
      days: [1, 2, 3, 4],
      startTime: "08:00",
      endTime: "17:00",
      pricePerSession: 40_000,
      isActive: true,
    },
    {
      id: "price-b-weekday-night",
      fieldTypeId: "type-b",
      days: [1, 2, 3, 4],
      startTime: "17:00",
      endTime: "23:00",
      pricePerSession: 60_000,
      isActive: true,
    },
    {
      id: "price-b-weekend",
      fieldTypeId: "type-b",
      days: [5, 6, 7],
      startTime: "08:00",
      endTime: "23:00",
      pricePerSession: 70_000,
      isActive: true,
    },
  ],
});

export function getPricing(): PricingData {
  return {
    rules: pricing.rules.map((rule) => ({
      ...rule,
      days: [...rule.days],
    })),
  };
}
