import type { ChangePasswordErrorCode, LoginErrorCode } from "@repo/contracts/auth/response";
import type { CommonErrorCode } from "@repo/contracts/base/error";
import type { BookingErrorCode } from "@repo/contracts/bookings/response";
import type { CustomerErrorCode } from "@repo/contracts/customers/response";
import type { EmployeeErrorCode } from "@repo/contracts/employees/response";
import type { FieldErrorCode } from "@repo/contracts/fields/response";
import type { ErrorCode } from "@repo/contracts/errors/catalog";
import type { PricingErrorCode } from "@repo/contracts/pricing/response";
import type { TransactionErrorCode } from "@repo/contracts/transactions/response";

type InCatalog<T extends ErrorCode> = T;

export type DomainErrorCodeCoverage = [
  InCatalog<LoginErrorCode>,
  InCatalog<ChangePasswordErrorCode>,
  InCatalog<CommonErrorCode>,
  InCatalog<BookingErrorCode>,
  InCatalog<CustomerErrorCode>,
  InCatalog<EmployeeErrorCode>,
  InCatalog<FieldErrorCode>,
  InCatalog<PricingErrorCode>,
  InCatalog<TransactionErrorCode>,
];
