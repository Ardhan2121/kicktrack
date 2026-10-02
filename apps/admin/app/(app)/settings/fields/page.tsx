import { FieldsPage } from "@/features/fields/components/fields-page";
import { getFields } from "@/features/fields/data/fields";

export default function FieldsRoute() {
  return <FieldsPage initialFields={getFields()} />;
}
