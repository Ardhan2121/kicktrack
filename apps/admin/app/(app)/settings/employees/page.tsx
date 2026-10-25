import { employeesSchema } from "@repo/contracts/employees";

import { requestServer } from "@/lib/api/server";
import { EmployeesPage } from "@/features/employees/components/employees-page";

export default async function EmployeesRoute() {
  const initialEmployees = await requestServer("/employees", employeesSchema);

  return <EmployeesPage initialEmployees={initialEmployees} />;
}
