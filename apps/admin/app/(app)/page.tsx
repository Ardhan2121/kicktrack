import { redirect } from "next/navigation";

// Sementara: semua role ke dashboard. Role-based (karyawan -> /schedule)
// setelah autentikasi tersedia.
export default function Home() {
  redirect("/dashboard");
}
