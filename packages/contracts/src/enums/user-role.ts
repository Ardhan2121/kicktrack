import { z } from "zod";

export const userRoleSchema = z.enum(["owner", "employee"]);

export type UserRole = z.infer<typeof userRoleSchema>;
