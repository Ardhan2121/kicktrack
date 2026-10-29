import { fieldsDataSchema } from "@repo/contracts/fields";

import { FieldsPage } from "@/features/fields/components/fields-page";
import { requestServer } from "@/lib/api/server";
import { requirePagePermission } from "@/lib/auth/page-guard";

export default async function FieldsRoute() {
  await requirePagePermission("field-types.manage");
  const initialFields = await requestServer("/fields", fieldsDataSchema);

  return <FieldsPage initialFields={initialFields} />;
}
