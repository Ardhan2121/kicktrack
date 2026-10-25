import { fieldsDataSchema } from "@repo/contracts/fields";
import { SchedulePage } from "@/features/schedule/components/schedule-page";
import { requestServer } from "@/lib/api/server";

export default async function ScheduleRoute() {
  const initialFields = await requestServer("/fields", fieldsDataSchema);

  return <SchedulePage initialFields={initialFields} />;
}
