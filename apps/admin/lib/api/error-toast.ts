import { toast } from "sonner";

import {
  ERROR_MESSAGES,
  FALLBACK_ERROR_MESSAGE,
  type AppErrorCode,
} from "./error-messages";
import { ApiError } from "./shared";

export interface ToastApiErrorOptions {
  // Pesan khusus konteks ini (menang atas katalog).
  overrides?: Partial<Record<AppErrorCode, string>>;
  // Kode yang pesannya dinamis dari server (ada angka/nominal) → tampilkan
  // message backend apa adanya, bukan pesan katalog.
  useServerMessage?: readonly AppErrorCode[];
  // Efek samping per kode, mis. { CUSTOMER_NOT_FOUND: () => void mutate() }.
  onCode?: Partial<Record<AppErrorCode, () => void>>;
  // Pesan fallback khusus konteks ini (default: "Gagal menyimpan...").
  fallbackMessage?: string;
}

const KNOWN_CODES: ReadonlySet<string> = new Set(Object.keys(ERROR_MESSAGES));

export function toastApiError(
  error: unknown,
  options?: ToastApiErrorOptions,
): void {
  const fallback = options?.fallbackMessage ?? FALLBACK_ERROR_MESSAGE;

  if (error instanceof ApiError) {
    const code = error.code as AppErrorCode;
    const override = options?.overrides?.[code];

    if (override !== undefined) {
      toast.error(override);
    } else if (options?.useServerMessage?.includes(code)) {
      toast.error(error.message);
    } else if (KNOWN_CODES.has(error.code)) {
      toast.error(ERROR_MESSAGES[code]);
    } else {
      if (process.env.NODE_ENV !== "production") {
        console.warn(
          `[toastApiError] kode error belum terdaftar: ${error.code}`,
        );
      }
      toast.error(fallback);
    }

    options?.onCode?.[code]?.();
    return;
  }

  toast.error(fallback);
}
