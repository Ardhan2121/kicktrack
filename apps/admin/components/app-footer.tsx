"use client";

import { TEAM_MEMBERS, TEAM_NAME } from "@/config/team";
import { Avatar, AvatarFallback } from "@repo/ui/components/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@repo/ui/components/dialog";

function initialsOf(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function TeamCreditDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="font-medium underline underline-offset-2 transition-colors hover:text-foreground">
          {TEAM_NAME}
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tim pengembang</DialogTitle>
          <DialogDescription>
            KickTrack dibuat oleh {TEAM_NAME}.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          {TEAM_MEMBERS.map((member) => (
            <div
              key={member.nim}
              className="flex items-center gap-3 rounded-xl border p-3"
            >
              <Avatar className="size-10">
                <AvatarFallback>{initialsOf(member.name)}</AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium">
                  {member.name}
                </span>
                <span className="text-muted-foreground text-xs tabular-nums">
                  NIM {member.nim}
                </span>
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function AppFooter() {
  return (
    <footer className="text-muted-foreground mt-auto flex items-center justify-center gap-1 border-t px-4 py-4 text-xs md:px-6">
      <span>© 2026 KickTrack · Dibuat oleh</span>
      <TeamCreditDialog />
    </footer>
  );
}
