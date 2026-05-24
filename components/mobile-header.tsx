"use client"

import { MockUserSwitcher } from "./mock-user-switcher"

export function MobileHeader() {
  return (
    <header className="md:hidden flex items-center justify-between h-14 px-4 border-b border-border bg-background sticky top-0 z-10">
      <span className="font-semibold text-base tracking-tight">Billboard</span>
      <MockUserSwitcher />
    </header>
  )
}
