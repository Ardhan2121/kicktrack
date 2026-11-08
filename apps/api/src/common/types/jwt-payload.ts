import type { UserRole } from "@repo/contracts/enums/user-role";

export interface JwtPayload {
  sub: string;
  name: string;
  email: string;
  role: UserRole;
}
