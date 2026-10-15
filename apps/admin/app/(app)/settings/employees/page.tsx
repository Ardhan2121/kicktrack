import type { Employee } from "@repo/contracts/employees";

import { requestServer } from "@/lib/api/server";
import { EmployeesPage } from "@/features/employees/components/employees-page";

export default async function EmployeesRoute() {
  const initialEmployees = await requestServer<Employee[]>("/employees");

  return <EmployeesPage initialEmployees={initialEmployees} />;
}
