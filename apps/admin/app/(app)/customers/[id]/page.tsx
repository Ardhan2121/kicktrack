import { CustomerDetail } from "@/features/customers/components/customer-detail";
import {
  getCustomerById,
  getCustomers,
} from "@/features/customers/data/customers";
import { notFound } from "next/navigation";

export default async function CustomerDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = getCustomerById(id);

  if (!customer) notFound();

  const existingPhones = getCustomers()
    .filter((item) => item.id !== id)
    .map((item) => item.phone);
  return (
    <CustomerDetail
      initialCustomer={customer}
      existingPhones={existingPhones}
    />
  );
}
