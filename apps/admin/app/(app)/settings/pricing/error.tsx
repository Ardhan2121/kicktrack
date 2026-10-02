"use client";

import { Button } from "@repo/ui/components/button";

export default function PricingError({ reset }: { reset: () => void }) {
  return (
    <div className="flex min-h-80 flex-col items-center justify-center gap-3 text-center">
      <h1 className="text-xl font-semibold">Tarif gagal dimuat</h1>
      <p className="text-muted-foreground text-sm">
        Terjadi kendala saat menyiapkan aturan tarif.
      </p>
      <Button onClick={reset}>Coba lagi</Button>
    </div>
  );
}
