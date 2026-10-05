import { z } from "zod";

export const loginRequestSchema = z.object({
  email: z
    .email("Masukkan alamat email yang valid.")
    .trim()
    .min(1, "Email wajib diisi."),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;
