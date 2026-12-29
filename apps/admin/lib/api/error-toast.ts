import { toast } from "sonner";

import { errorMessageOf, FALLBACK_ERROR_MESSAGE } from "./shared";
import type { AppErrorCode } from "./shared";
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

export function toastApiError(
  error: unknown,
  options?: ToastApiErrorOptions,
): void {
  const fallback = options?.fallbackMessage ?? FALLBACK_ERROR_MESSAGE;

  if (error instanceof ApiError) {
    const code = error.code;
    const override = options?.overrides?.[code];

    if (override !== undefined) {
      toast.error(override);
    } else if (options?.useServerMessage?.includes(code)) {
      toast.error(error.message);
    } else {
      toast.error(errorMessageOf(code));
    }

    options?.onCode?.[code]?.();
    return;
  }

  toast.error(fallback);
}
