import { CustomersPage } from "@/features/customers/components/customers-page";
import { getCustomers } from "@/features/customers/data/customers";

export default function CustomersRoute() {
  return <CustomersPage initialCustomers={getCustomers()} />;
}
