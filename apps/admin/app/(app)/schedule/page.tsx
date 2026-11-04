import { customersSchema } from "@repo/contracts/customers";
import { fieldsDataSchema } from "@repo/contracts/fields";
import { SchedulePage } from "@/features/schedule/components/schedule-page";
import { requestServer } from "@/lib/api/server";
import { requirePagePermission } from "@/lib/auth/page-guard";

interface ScheduleRouteProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ScheduleRoute({
  searchParams,
}: ScheduleRouteProps) {
  await requirePagePermission("schedule.view");
  const [initialFields, initialCustomers, params] = await Promise.all([
    requestServer("/fields", fieldsDataSchema),
    requestServer("/customers", customersSchema),
    searchParams,
  ]);
  const customerId =
    typeof params.customerId === "string" ? params.customerId : undefined;

  return (
    <SchedulePage
      initialFields={initialFields}
      initialCustomers={initialCustomers}
      customerIdParam={customerId}
    />
  );
}
