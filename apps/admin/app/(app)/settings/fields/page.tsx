import { fieldsDataSchema } from "@repo/contracts/fields";

import { FieldsPage } from "@/features/fields/components/fields-page";
import { requestServer } from "@/lib/api/server";

export default async function FieldsRoute() {
  const initialFields = await requestServer("/fields", fieldsDataSchema);

  return <FieldsPage initialFields={initialFields} />;
}
