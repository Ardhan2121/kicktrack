import { customerSchema } from "@repo/contracts/customers";
import type { Customer } from "@repo/contracts/customers";
import { notFound } from "next/navigation";

import { CustomerDetail } from "@/features/customers/components/customer-detail";
import { requestServer } from "@/lib/api/server";
import { requirePagePermission } from "@/lib/auth/page-guard";
import { ApiError } from "@/lib/api/shared";

export default async function CustomerDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePagePermission("customers.view");
  const { id } = await params;

  let customer: Customer;
  try {
    customer = await requestServer(`/customers/${id}`, customerSchema);
  } catch (error) {
    if (error instanceof ApiError && error.code === "CUSTOMER_NOT_FOUND") {
      notFound();
    }
    throw error;
  }

  return <CustomerDetail initialCustomer={customer} />;
}
