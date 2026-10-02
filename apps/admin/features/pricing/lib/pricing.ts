import type {
  CreatePricingRuleInput,
  PricingRule,
} from "@repo/contracts/pricing";
import {
  weekdayLabels,
  weekdays,
  type Weekday,
} from "@repo/contracts/weekdays";

type PricingRuleCandidate = CreatePricingRuleInput & {
  id?: string;
  isActive: boolean;
};

export function formatPricingDays(days: Weekday[]): string {
  const orderedDays = weekdays.filter((day) => days.includes(day));
  if (orderedDays.length === weekdays.length) return "Setiap hari";

  const groups: Weekday[][] = [];
  for (const day of orderedDays) {
    const previousDay = groups.at(-1)?.at(-1);
    const isConsecutive =
      previousDay !== undefined &&
      weekdays.indexOf(day) === weekdays.indexOf(previousDay) + 1;

    if (isConsecutive) groups.at(-1)?.push(day);
    else groups.push([day]);
  }

  return groups
    .map((group) => {
      const [firstDay, ...remainingDays] = group;
      if (!firstDay) return "";

      if (group.length <= 2) {
        return group.map((day) => weekdayLabels[day].short).join(", ");
      }

      const lastDay = remainingDays.at(-1) ?? firstDay;
      return `${weekdayLabels[firstDay].short}-${weekdayLabels[lastDay].short}`;
    })
    .join(", ");
}

export function findOverlappingPricingRule(
  rules: PricingRule[],
  candidate: PricingRuleCandidate,
): PricingRule | undefined {
  if (!candidate.isActive) return undefined;

  return rules.find(
    (rule) =>
      rule.isActive &&
      rule.id !== candidate.id &&
      rule.fieldTypeId === candidate.fieldTypeId &&
      rule.days.some((day) => candidate.days.includes(day)) &&
      candidate.startTime < rule.endTime &&
      candidate.endTime > rule.startTime,
  );
}
