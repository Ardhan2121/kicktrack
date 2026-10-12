import type { Employee } from "@repo/contracts/employees";

import { requestServer } from "@/lib/api/server";
import { EmployeesPage } from "@/features/employees/components/employees-page";
import { getEmployees } from "@/features/employees/data/employees";

export default async function EmployeesRoute() {
  let initialEmployees = getEmployees();
  try {
    initialEmployees = await requestServer<Employee[]>("/employees");
  } catch {
    // Fallback mock saat API mati; dibersihkan di Fase 6.
  }

  return <EmployeesPage initialEmployees={initialEmployees} />;
}
