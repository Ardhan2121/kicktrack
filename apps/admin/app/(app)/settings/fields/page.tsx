import type { FieldsData } from "@repo/contracts/fields";

import { FieldsPage } from "@/features/fields/components/fields-page";
import { requestServer } from "@/lib/api/server";

export default async function FieldsRoute() {
  const initialFields = await requestServer<FieldsData>("/fields");

  return <FieldsPage initialFields={initialFields} />;
}
