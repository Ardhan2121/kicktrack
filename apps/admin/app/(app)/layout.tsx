import { AppFooter } from "@/components/app-footer";
import { AppHeader } from "@/components/app-header";
import { AppSidebar } from "@/components/app-sidebar";
import { meResponseSchema } from "@repo/contracts/auth";
import { venueSettingsSchema } from "@repo/contracts/venue";
import { SidebarInset, SidebarProvider } from "@repo/ui/components/sidebar";
import { TooltipProvider } from "@repo/ui/components/tooltip";
import { cookies } from "next/headers";

import { requestServer } from "@/lib/api/server";
import { SessionUserProvider } from "@/features/auth/components/session-user-provider";
import { VenueSettingsProvider } from "@/features/venue/components/venue-settings-provider";

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";
  const initialSettings = await requestServer(
    "/venue-settings",
    venueSettingsSchema,
  );
  const { user } = await requestServer("/auth/me", meResponseSchema);

  return (
    <TooltipProvider>
      <SessionUserProvider user={user}>
        <VenueSettingsProvider initialSettings={initialSettings}>
          <SidebarProvider defaultOpen={defaultOpen}>
            <AppSidebar user={user} />
            <SidebarInset className="overflow-hidden">
              <AppHeader />
              <div className="flex flex-1 flex-col p-4 md:p-6">{children}</div>
              <AppFooter />
            </SidebarInset>
          </SidebarProvider>
        </VenueSettingsProvider>
      </SessionUserProvider>
    </TooltipProvider>
  );
}
