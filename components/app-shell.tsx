"use client"

import { DesktopSidebar } from "./desktop-sidebar"
import { DesktopHeader } from "./desktop-header"
import { MobileHeader } from "./mobile-header"
import { MobileNav } from "./mobile-nav"
import storage from "@/lib/storage"

export function AppShell({ children }: { children: React.ReactNode }) {
  // Seed synchronously so data is ready before any child useEffect reads it.
  // storage.seed() is idempotent and checks typeof window internally.
  storage.seed()

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <DesktopSidebar />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <MobileHeader />
        <DesktopHeader />
        <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
          {children}
        </main>
        <MobileNav />
      </div>
    </div>
  )
}
