import { employeesSchema } from "@repo/contracts/employees";

import { requestServer } from "@/lib/api/server";
import { requirePagePermission } from "@/lib/auth/page-guard";
import { EmployeesPage } from "@/features/employees/components/employees-page";

export default async function EmployeesRoute() {
  await requirePagePermission("employees.manage");
  const initialEmployees = await requestServer("/employees", employeesSchema);

  return <EmployeesPage initialEmployees={initialEmployees} />;
}
