"use client";

import type { Customer, CustomerFormValues } from "@repo/contracts/customers";
import { Button } from "@repo/ui/components/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { toastApiError } from "@/lib/api/error-toast";
import { useCustomer } from "@/features/customers/hooks/use-customer";
import { useCustomerMutations } from "@/features/customers/hooks/use-customer-mutations";
import { customerMutationErrorOptions } from "../lib/customer-errors";

import { CustomerFormSheet } from "./customer-form-sheet";
import { DetailHeader } from "./customer-detail/detail-header";
import { KpiStrip } from "./customer-detail/kpi-strip";
import { ProfileCards } from "./customer-detail/profile-cards";
import { SegmentTrack } from "./customer-detail/segment-track";
import { HeatmapSection } from "./customer-detail/visit-heatmap";
import { CalendarUnitSection } from "./customer-detail/visit-calendar";
import { ActivityTabs } from "./customer-detail/activity-tabs";

interface CustomerDetailProps {
  initialCustomer: Customer;
}

export function CustomerDetail({ initialCustomer }: CustomerDetailProps) {
  const { customer: liveCustomer, mutate } = useCustomer(initialCustomer.id, initialCustomer);
  const { saveCustomer: persistCustomer, changeStatus: updateStatus } = useCustomerMutations();
  const customer = liveCustomer ?? initialCustomer;
  const [formOpen, setFormOpen] = useState(false);

  async function saveCustomer(values: CustomerFormValues) {
    try {
      await persistCustomer(customer.id, values);
      toast.success("Pelanggan diperbarui.");
    } catch (error) {
      toastApiError(error, customerErrorOptions);
      throw error;
    }
  }

  const customerErrorOptions = customerMutationErrorOptions(
    mutate,
    "Data sudah berubah, memuat ulang halaman.",
  );

  async function confirmStatusChange() {
    try {
      await updateStatus(customer.id, !customer.isActive);
      toast.success(customer.isActive ? "Pelanggan dinonaktifkan." : "Pelanggan diaktifkan kembali.");
    } catch (error) {
      toastApiError(error, customerErrorOptions);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-5">
      <Button variant="ghost" size="sm" className="self-start" asChild>
        <Link href="/customers">
          <ArrowLeft data-icon="inline-start" />
          Kembali ke pelanggan
        </Link>
      </Button>

      {/* 1. Header profil — sticky */}
      <DetailHeader customer={customer} onEdit={() => setFormOpen(true)} onConfirmStatusChange={confirmStatusChange} />

      {/* 2. Strip KPI — 6 kartu, bahasa grid slot */}
      <KpiStrip customer={customer} />

      {/* Profil ringkas + preferensi (data yang sudah ada, tanpa field baru) */}
      <ProfileCards customer={customer} />

      {/* 3. Jalur segmen */}
      <SegmentTrack customer={customer} />

      {/* 4. Heatmap pola main */}
      <HeatmapSection customer={customer} />

      {/* 5. Kalender 12 bulan */}
      <CalendarUnitSection customer={customer} />

      {/* 6. Tab */}
      <ActivityTabs customer={customer} />

      <CustomerFormSheet key={customer.id} customer={customer} open={formOpen} onOpenChange={setFormOpen} onSave={saveCustomer} />
    </div>
  );
}
