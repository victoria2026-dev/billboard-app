"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Table2, BarChart3, Crown, Settings, CalendarDays } from "lucide-react"
import { cn } from "@/lib/utils"
import { useMockUser } from "@/context/mock-user-context"
import type { Role } from "@/types"

const NAV_ITEMS = [
  { href: "/tracker",    label: "Tracker",   icon: Table2,       roles: ["creator", "lead", "leadership", "admin"] as Role[] },
  { href: "/calendar",   label: "Calendar",  icon: CalendarDays, roles: ["creator", "lead", "leadership", "admin"] as Role[] },
  { href: "/dashboard",  label: "Dashboard", icon: BarChart3,    roles: ["creator", "lead", "leadership", "admin"] as Role[] },
  { href: "/leadership", label: "Leadership",icon: Crown,        roles: ["lead", "admin"] as Role[] },
  { href: "/settings",   label: "Settings",  icon: Settings,     roles: ["creator", "lead", "leadership", "admin"] as Role[] },
]

export function MobileNav() {
  const pathname = usePathname()
  const { mockUser } = useMockUser()
  const visible = NAV_ITEMS.filter((item) => item.roles.includes(mockUser.role))

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-border z-20 pb-safe">
      <div className="flex">
        {visible.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/")
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex-1 flex flex-col items-center gap-1 py-3 text-xs transition-colors",
                active ? "text-primary" : "text-muted-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
