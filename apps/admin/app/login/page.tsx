import { LoginForm } from "@/features/auth/components/login-form";
import { AppLogo } from "@/components/app-logo";
import { TeamCreditDialog } from "@/components/app-footer";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Metadata } from "next";
import Image from "next/image";
import { connection } from "next/server";

export const metadata: Metadata = {
  title: "Masuk",
};

const sportsQuotes = [
  {
    text: "Sang juara terus bermain sampai mereka melakukannya dengan benar.",
    author: "Billie Jean King",
  },
  {
    text: "Jangan menghitung hari. Buatlah setiap hari berarti.",
    author: "Muhammad Ali",
  },
  {
    text: "Saya telah gagal berulang kali dalam hidup, dan karena itulah saya berhasil.",
    author: "Michael Jordan",
  },
  {
    text: "Kesuksesan bukanlah kebetulan. Itu adalah kerja keras, ketekunan, dan pengorbanan.",
    author: "Pele",
  },
  {
    text: "Hal terpenting adalah mencoba menginspirasi orang agar mereka hebat dalam apa pun yang mereka lakukan.",
    author: "Kobe Bryant",
  },
] as const;

export default async function LoginPage() {
  await connection();

  const quote =
    sportsQuotes[Math.floor(Math.random() * sportsQuotes.length)] ??
    sportsQuotes[0];

  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      <section className="flex flex-col gap-4 p-6 md:p-10">
        <div className="animate-in fade-in slide-in-from-top-2 fill-mode-both flex items-center justify-between gap-2 duration-500 motion-reduce:animate-none">
          <div className="flex items-center gap-2 font-medium">
            <AppLogo
              width={48}
              height={48}
              className="size-10 md:size-11 lg:size-12"
            />
          </div>
          <ThemeToggle />
        </div>

        <div className="flex flex-1 items-center justify-center">
          <div className="animate-in fade-in slide-in-from-bottom-4 fill-mode-both w-full max-w-xs delay-150 duration-700 motion-reduce:animate-none">
            <LoginForm />
          </div>
        </div>

        <p className="text-muted-foreground animate-in fade-in fill-mode-both flex justify-center gap-1 text-xs delay-300 duration-700 motion-reduce:animate-none">
          <span>© 2026 KickTrack · Dibuat oleh</span>
          <TeamCreditDialog />
        </p>
      </section>

      <section className="relative hidden overflow-hidden bg-black lg:block">
        <Image
          src="/test.jpeg"
          alt="Lapangan olahraga"
          fill
          priority
          unoptimized
          className="animate-in zoom-in-105 fill-mode-both mask-b-from-70% mask-b-to-100% object-cover duration-1000 motion-reduce:animate-none"
        />

        <blockquote className="animate-in fade-in slide-in-from-bottom-4 fill-mode-both absolute right-12 bottom-12 left-12 z-10 text-white delay-300 duration-700 motion-reduce:animate-none">
          <p className="max-w-lg text-2xl leading-snug font-medium text-balance">
            &ldquo;{quote.text}&rdquo;
          </p>
          <footer className="mt-4 text-sm tracking-wider text-white/70">
            {quote.author}
          </footer>
        </blockquote>
      </section>
    </main>
  );
}
