"use client";

import { Button } from "@repo/ui/components/button";

export default function BookingsError({ reset }: { reset: () => void }) {
  return (
    <div className="flex min-h-80 flex-col items-center justify-center gap-3 text-center">
      <h1 className="text-xl font-semibold">Data booking gagal dimuat</h1>
      <p className="text-muted-foreground text-sm">
        Terjadi kendala saat menyiapkan data booking. Periksa koneksi server lalu coba lagi.
      </p>
      <Button onClick={reset}>Coba lagi</Button>
    </div>
  );
}
