import { z } from "zod";

export const loginRequestSchema = z.object({
  email: z
    .email("Masukkan alamat email yang valid.")
    .trim()
    .min(1, "Email wajib diisi."),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;

// Standar panjang diikuti dari createEmployeeSchema: kata sandi baru
// minimal 8 karakter. Kata sandi lama tidak dibatasi — salah sandi
// ditolak lewat kode INVALID_CURRENT_PASSWORD, bukan validasi bentuk.
export const changePasswordRequestSchema = z.object({
  currentPassword: z.string().min(1, "Kata sandi lama wajib diisi."),
  newPassword: z.string().min(8, "Kata sandi baru minimal 8 karakter."),
});

export type ChangePasswordRequest = z.infer<typeof changePasswordRequestSchema>;

// Form-level: kontrak + konfirmasi untuk UX client. confirmPassword tidak
// masuk ChangePasswordRequest — payload ke backend tidak berubah.
export const changePasswordFormSchema = changePasswordRequestSchema
  .extend({
    confirmPassword: z.string().min(1, "Konfirmasi kata sandi wajib diisi."),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Konfirmasi tidak sama dengan kata sandi baru.",
    path: ["confirmPassword"],
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordFormSchema>;
