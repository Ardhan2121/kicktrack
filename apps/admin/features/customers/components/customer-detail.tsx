"use client";

import type { Customer, CustomerFormValues } from "@repo/contracts/customers";
import { Button } from "@repo/ui/components/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { toastApiError } from "@/lib/api/error-toast";
import { can } from "@/config/authorization";
import { useSessionUser } from "@/features/auth/components/session-user-provider";
import { useCustomer } from "@/features/customers/hooks/use-customer";
import { useCustomerMutations } from "@/features/customers/hooks/use-customer-mutations";
import { customerMutationErrorOptions } from "../lib/customer-errors";

import { CustomerFormSheet } from "./customer-form-sheet";
import { DetailHeader } from "./customer-detail/detail-header";
import { ValueHero } from "./customer-detail/value-hero";
import { DetailTabs } from "./customer-detail/detail-tabs";

interface CustomerDetailProps {
  initialCustomer: Customer;
}

export function CustomerDetail({ initialCustomer }: CustomerDetailProps) {
  const { customer: liveCustomer, mutate } = useCustomer(
    initialCustomer.id,
    initialCustomer,
  );
  const { saveCustomer: persistCustomer, changeStatus: updateStatus } =
    useCustomerMutations();
  const customer = liveCustomer ?? initialCustomer;
  const [formOpen, setFormOpen] = useState(false);
  const sessionUser = useSessionUser();
  const canManage = sessionUser ? can(sessionUser, "customers.manage") : true;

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
      toast.success(
        customer.isActive
          ? "Pelanggan dinonaktifkan."
          : "Pelanggan diaktifkan kembali.",
      );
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
      <DetailHeader
        customer={customer}
        canManage={canManage}
        onEdit={() => setFormOpen(true)}
        onConfirmStatusChange={confirmStatusChange}
      />

      {/* 2. Hero nilai pelanggan: angka + tren 12 bulan + sisa tagihan aktif */}
      <ValueHero customer={customer} />

      {/* 3. Tab konten: pola · finansial · riwayat booking · profil & catatan */}
      <DetailTabs customer={customer} />

      <CustomerFormSheet
        key={customer.id}
        customer={customer}
        open={formOpen}
        onOpenChange={setFormOpen}
        onSave={saveCustomer}
      />
    </div>
  );
}
