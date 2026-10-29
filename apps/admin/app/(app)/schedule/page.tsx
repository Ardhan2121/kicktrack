import { fieldsDataSchema } from "@repo/contracts/fields";
import { SchedulePage } from "@/features/schedule/components/schedule-page";
import { requestServer } from "@/lib/api/server";
import { requirePagePermission } from "@/lib/auth/page-guard";

export default async function ScheduleRoute() {
  await requirePagePermission("schedule.view");
  const initialFields = await requestServer("/fields", fieldsDataSchema);

  return <SchedulePage initialFields={initialFields} />;
}
