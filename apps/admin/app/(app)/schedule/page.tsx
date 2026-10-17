import type { FieldsData } from "@repo/contracts/fields";
import { getFields } from "@/features/fields/data/fields";
import { SchedulePage } from "@/features/schedule/components/schedule-page";
import { requestServer } from "@/lib/api/server";

export default async function ScheduleRoute() {
  let initialFields: FieldsData;
  try {
    initialFields = await requestServer<FieldsData>("/fields");
  } catch {
    initialFields = getFields();
  }

  return <SchedulePage initialFields={initialFields} />;
}
