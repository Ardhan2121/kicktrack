import { ReactScan } from "@/components/react-scan";
import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { cn } from "@repo/ui/lib/utils";
import { Toaster } from "@repo/ui/components/sonner";
import { ThemeProvider } from "@teispace/next-themes";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: {
    default: "KickTrack",
    template: "%s | KickTrack",
  },
  description: "Sistem pengelolaan operasional venue olahraga.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={cn("font-sans", sans.variable)}
    >
      <body className="antialiased">
        <ReactScan />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          storage="local"
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
