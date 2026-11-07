import { ERROR_CATALOG } from "@repo/contracts/base/error";

import { AppError } from "../common/errors/app-error.js";

export function sessionExpired(): AppError {
  return new AppError(
    "INVALID_CREDENTIALS",
    ERROR_CATALOG.UNAUTHORIZED.message,
  );
}
