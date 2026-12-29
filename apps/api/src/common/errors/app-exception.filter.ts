import {
  Catch,
  HttpException,
  Logger,
  type ArgumentsHost,
  type ExceptionFilter,
} from "@nestjs/common";
import type { Response } from "express";

import { ERROR_CATALOG } from "@repo/contracts/base/error";
import type { CommonErrorCode } from "@repo/contracts/base/error";

const CODE_BY_STATUS: Partial<Record<number, CommonErrorCode>> = {
  400: "VALIDATION_ERROR",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
};

@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(AppExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    if (exception instanceof HttpException) {
      response.status(exception.getStatus()).json(this.bodyOf(exception));
      return;
    }
    if (exception instanceof Error) {
      this.logger.error(exception.message, exception.stack);
    } else {
      this.logger.error(exception);
    }
    const { status, message } = ERROR_CATALOG.INTERNAL_SERVER_ERROR;
    response.status(status).json({ code: "INTERNAL_SERVER_ERROR", message });
  }

  private bodyOf(exception: HttpException): unknown {
    const body = exception.getResponse();
    if (
      typeof body === "object" &&
      body !== null &&
      "code" in body &&
      typeof body.code === "string" &&
      "message" in body &&
      typeof body.message === "string"
    ) {
      return body;
    }
    const code = CODE_BY_STATUS[exception.getStatus()];
    if (code) return { code, message: ERROR_CATALOG[code].message };
    return body;
  }
}
