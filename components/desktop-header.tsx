"use client"

import { usePathname } from "next/navigation"
import { MockUserSwitcher } from "./mock-user-switcher"

const PAGE_TITLES: Record<string, string> = {
  "/tracker":    "Content Tracker",
  "/dashboard":  "Output Dashboard",
  "/leadership": "Leadership View",
  "/settings":   "Settings",
}

function getTitle(pathname: string): string {
  if (pathname.startsWith("/tracker/new")) return "New Record"
  if (pathname.match(/^\/tracker\/.+/)) return "Record Detail"
  return PAGE_TITLES[pathname] ?? "Billboard"
}

export function DesktopHeader() {
  const pathname = usePathname()

  return (
    <header className="hidden md:flex items-center justify-between h-14 px-6 border-b border-border bg-background/95 backdrop-blur sticky top-0 z-10">
      <h1 className="text-sm font-semibold text-foreground">{getTitle(pathname)}</h1>
      <MockUserSwitcher />
    </header>
  )
}
