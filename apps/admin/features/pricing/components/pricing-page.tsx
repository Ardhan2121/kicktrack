"use client";

import type { FieldType } from "@repo/contracts/fields";
import type { PricingData, UpsertPricingSlotsInput } from "@repo/contracts/pricing";
import { Badge } from "@repo/ui/components/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import { Kbd, KbdGroup } from "@repo/ui/components/kbd";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@repo/ui/components/empty";
import { Tabs, TabsList, TabsTrigger } from "@repo/ui/components/tabs";
import { CircleDollarSign } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { StaggerItem } from "@/components/reveal";
import { toastApiError } from "@/lib/api/error-toast";
import { useVenueSettingsRequired } from "@/features/venue/hooks/use-venue-settings";

import { usePricing } from "../hooks/use-pricing";
import { usePricingMutations } from "../hooks/use-pricing-mutations";

import { PriceHeatmap } from "./price-heatmap";

interface PricingPageProps {
  initialPricing: PricingData;
  fieldTypes: FieldType[];
}

const pricingErrorOptions = {
  onCode: {
    FIELD_TYPE_NOT_FOUND: () => {
      toast.error("Tipe lapangan tidak berubah — muat ulang halaman.");
    },
  },
  useServerMessage: ["PRICING_SLOTS_INVALID"] as const,
  fallbackMessage: "Gagal menyimpan perubahan tarif.",
};

export function PricingPage({ initialPricing, fieldTypes }: PricingPageProps) {
  const venueSettings = useVenueSettingsRequired();
  const { pricing } = usePricing(initialPricing);
  const { saveSlots, isMutating } = usePricingMutations();
  const [activeTypeId, setActiveTypeId] = useState(fieldTypes[0]?.id ?? "");
  const slots = pricing?.slots ?? initialPricing.slots;

  async function handleSave(
    fieldTypeId: string,
    input: UpsertPricingSlotsInput,
  ): Promise<boolean> {
    try {
      await saveSlots(fieldTypeId, input);
      toast.success(
        `Perubahan tarif berhasil disimpan (${input.slots.length} jam).`,
      );
      return true;
    } catch (error) {
      toastApiError(error, pricingErrorOptions);
      return false;
    }
  }

  if (fieldTypes.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
        <StaggerItem delay={0.05}>
          <PricingPageHeader />
        </StaggerItem>
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CircleDollarSign />
            </EmptyMedia>
            <EmptyTitle>Belum ada tipe lapangan</EmptyTitle>
            <EmptyDescription>
              Tambahkan tipe lapangan terlebih dahulu untuk mengatur tarifnya.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent />
        </Empty>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <StaggerItem delay={0.05}>
        <PricingPageHeader />
      </StaggerItem>
      <StaggerItem delay={0.17}>
      <Tabs
        value={activeTypeId}
        onValueChange={setActiveTypeId}
        className="gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            {fieldTypes.map((fieldType) => (
              <TabsTrigger key={fieldType.id} value={fieldType.id}>
                {fieldType.name}
                {fieldType.isActive ? null : (
                  <Badge variant="secondary" className="ml-2">
                    nonaktif
                  </Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Grid tarif</CardTitle>
            <CardDescription>
              Harga per sesi satu jam. Jam tanpa tarif tidak dapat dijadwalkan.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PriceHeatmap
              fieldTypes={fieldTypes}
              slots={slots}
              onSave={handleSave}
              isMutating={isMutating}
            />
          </CardContent>
          <CardFooter className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Pintasan:</span>
            <span className="flex items-center gap-1.5">
              <KbdGroup>
                <Kbd>Shift</Kbd>
                <span>+</span>
                <Kbd>Klik</Kbd>
              </KbdGroup>
              tambah rentang
            </span>
            <span className="flex items-center gap-1.5">
              <KbdGroup>
                <Kbd>Shift</Kbd>
                <span>+</span>
                <Kbd>Hover</Kbd>
              </KbdGroup>
              preview
            </span>
            <span className="flex items-center gap-1.5">
              <Kbd>Esc</Kbd> batalkan
            </span>
            <span className="flex items-center gap-1.5">
              <KbdGroup>
                <Kbd>Enter</Kbd>
                <span>/</span>
                <Kbd>Space</Kbd>
              </KbdGroup>
              edit terfokus
            </span>
          </CardFooter>
        </Card>
      </Tabs>
      </StaggerItem>
    </div>
  );
}

function PricingPageHeader() {
  return (
    <section className="flex flex-col gap-1">
      <p className="text-primary text-sm font-medium">Konfigurasi harga</p>
      <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
        Tarif
      </h1>
      <p className="text-muted-foreground text-sm">
        Atur harga per sesi pada setiap hari dan jam. Perubahan berlaku setelah
        disimpan.
      </p>
    </section>
  );
}
