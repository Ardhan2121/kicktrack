import { customersSchema } from "@repo/contracts/customers";

import { CustomersPage } from "@/features/customers/components/customers-page";
import { requestServer } from "@/lib/api/server";

export default async function CustomersRoute() {
  const initialCustomers = await requestServer("/customers", customersSchema);

  return <CustomersPage initialCustomers={initialCustomers} />;
}
