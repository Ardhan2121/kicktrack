import type { Customer } from "@repo/contracts/customers";

import { requestServer } from "@/lib/api/server";
import { CustomersPage } from "@/features/customers/components/customers-page";
import { getCustomers } from "@/features/customers/data/customers";

export default async function CustomersRoute() {
  let initialCustomers = getCustomers();
  try {
    initialCustomers = await requestServer<Customer[]>("/customers");
  } catch {
    // Fallback mock saat API mati; dibersihkan di Fase 6.
  }

  return <CustomersPage initialCustomers={initialCustomers} />;
}
