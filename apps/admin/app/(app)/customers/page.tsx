import type { Customer } from "@repo/contracts/customers";

import { CustomersPage } from "@/features/customers/components/customers-page";
import { requestServer } from "@/lib/api/server";

export default async function CustomersRoute() {
  const initialCustomers = await requestServer<Customer[]>("/customers");

  return <CustomersPage initialCustomers={initialCustomers} />;
}
