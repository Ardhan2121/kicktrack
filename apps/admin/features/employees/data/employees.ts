import { employeesSchema, type Employee } from "@repo/contracts/employees";

const employees = employeesSchema.parse([
  {
    id: "emp-nadia-putri",
    name: "Nadia Putri",
    email: "nadia@kicktrack.id",
    role: "employee",
    isActive: true,
    createdAt: "2025-08-12T09:30:00+07:00",
  },
  {
    id: "emp-rizky-maulana",
    name: "Rizky Maulana",
    email: "rizky@kicktrack.id",
    role: "employee",
    isActive: true,
    createdAt: "2025-10-04T13:15:00+07:00",
  },
  {
    id: "emp-salsa-nabila",
    name: "Salsa Nabila",
    email: "salsa@kicktrack.id",
    role: "employee",
    isActive: true,
    createdAt: "2026-01-19T08:45:00+07:00",
  },
  {
    id: "emp-bayu-prakoso",
    name: "Bayu Prakoso",
    email: "bayu@kicktrack.id",
    role: "employee",
    isActive: false,
    createdAt: "2025-06-21T11:00:00+07:00",
  },
  {
    id: "emp-farhan-akbar",
    name: "Farhan Akbar",
    email: "farhan@kicktrack.id",
    role: "employee",
    isActive: true,
    createdAt: "2026-07-08T15:20:00+07:00",
  },
  {
    id: "emp-indah-lestari",
    name: "Indah Lestari",
    email: "indah@kicktrack.id",
    role: "employee",
    isActive: false,
    createdAt: "2025-12-02T10:10:00+07:00",
  },
]);

export function getEmployees(): Employee[] {
  return employees.map((employee) => ({ ...employee }));
}
