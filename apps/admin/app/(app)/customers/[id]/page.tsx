import type { Customer } from "@repo/contracts/customers";
import { notFound } from "next/navigation";

import { requestServer } from "@/lib/api/server";
import { CustomerDetail } from "@/features/customers/components/customer-detail";
import { getCustomerById } from "@/features/customers/data/customers";

export default async function CustomerDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let customer: Customer | undefined;
  try {
    customer = await requestServer<Customer>(`/customers/${id}`);
  } catch {
    // Fallback mock saat API mati; dibersihkan di Fase 6.
    customer = getCustomerById(id);
  }

  if (!customer) notFound();

  return <CustomerDetail initialCustomer={customer} />;
}
