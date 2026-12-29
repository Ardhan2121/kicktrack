import type { ToastApiErrorOptions } from "@/lib/api/error-toast";

export function customerMutationErrorOptions(
  remutate: () => unknown,
  notFoundMessage?: string,
): ToastApiErrorOptions {
  return {
    overrides: {
      FORBIDDEN: "Tidak punya akses untuk mengubah data pelanggan.",
      ...(notFoundMessage !== undefined
        ? { CUSTOMER_NOT_FOUND: notFoundMessage }
        : {}),
    },
    onCode: {
      CUSTOMER_NOT_FOUND: () => {
        void remutate();
      },
    },
  };
}
