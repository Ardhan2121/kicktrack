import { HttpException } from "@nestjs/common";

import { ERROR_CATALOG } from "@repo/contracts/base/error";
import type { ServerErrorCode } from "@repo/contracts/base/error";

export class AppError extends HttpException {
  readonly code: ServerErrorCode;

  constructor(code: ServerErrorCode, message?: string) {
    const { status, message: defaultMessage } = ERROR_CATALOG[code];
    super({ code, message: message ?? defaultMessage }, status);
    this.code = code;
  }
}
