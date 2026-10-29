import { customersSchema } from "@repo/contracts/customers";

import { CustomersPage } from "@/features/customers/components/customers-page";
import { requestServer } from "@/lib/api/server";
import { requirePagePermission } from "@/lib/auth/page-guard";

export default async function CustomersRoute() {
  await requirePagePermission("customers.view");
  const initialCustomers = await requestServer("/customers", customersSchema);

  return <CustomersPage initialCustomers={initialCustomers} />;
}
