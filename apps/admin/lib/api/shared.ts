import type { AppErrorCode } from "./error-messages";

export class ApiError extends Error {
  readonly code: AppErrorCode;

  constructor(code: AppErrorCode, message: string) {
    super(message);
    this.name = "ApiError";
    this.code = code;
  }
}
