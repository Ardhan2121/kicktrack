import { EmployeesPage } from "@/features/employees/components/employees-page";
import { getEmployees } from "@/features/employees/data/employees";

export default function EmployeesRoute() {
  return <EmployeesPage initialEmployees={getEmployees()} />;
}
