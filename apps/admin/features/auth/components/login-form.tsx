"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { loginRequestSchema, type LoginRequest } from "@repo/contracts/auth";
import { Button } from "@repo/ui/components/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@repo/ui/components/field";
import { Input } from "@repo/ui/components/input";
import { LogIn } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { ApiError, login } from "@/lib/api";

export function LoginForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginRequest>({
    resolver: zodResolver(loginRequestSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setIsSubmitting(true);
    try {
      const { user } = await login(values.email, values.password);
      router.push(user.role === "owner" ? "/dashboard" : "/schedule");
    } catch (error) {
      if (error instanceof ApiError && error.code === "INVALID_CREDENTIALS") {
        toast.error("Email atau kata sandi salah.");
      } else if (
        error instanceof ApiError &&
        error.code === "ACCOUNT_INACTIVE"
      ) {
        toast.error("Akun sudah nonaktif. Hubungi owner.");
      } else if (error instanceof ApiError) {
        toast.error(error.message);
      } else {
        toast.error("Login gagal. Silakan coba lagi.");
      }
      setIsSubmitting(false);
    }
  });

  return (
    <form className="flex flex-col gap-6" noValidate onSubmit={onSubmit}>
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-semibold">Masuk ke akun Anda</h1>
          <p className="text-muted-foreground text-sm text-balance">
            Masukkan email dan kata sandi untuk mengakses KickTrack.
          </p>
        </div>

        <Field data-invalid={Boolean(errors.email)}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            {...register("email")}
            id="email"
            type="email"
            autoComplete="email"
            autoFocus
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            placeholder="nama@kicktrack.id"
          />
          <FieldError id="email-error" errors={[errors.email]} />
        </Field>

        <Field data-invalid={Boolean(errors.password)}>
          <FieldLabel htmlFor="password">Kata sandi</FieldLabel>
          <Input
            {...register("password")}
            id="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : undefined}
            placeholder="Masukkan kata sandi"
          />
          <FieldError id="password-error" errors={[errors.password]} />
        </Field>

        <Field>
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            <LogIn />
            Masuk
          </Button>
          <p className="text-muted-foreground text-center text-xs">
            Hanya owner dan karyawan aktif yang dapat mengakses sistem.
          </p>
        </Field>
      </FieldGroup>
    </form>
  );
}
