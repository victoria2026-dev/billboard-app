"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Table2, BarChart3, Crown, Settings, Moon, Sun, CalendarDays } from "lucide-react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"
import { useMockUser } from "@/context/mock-user-context"
import type { Role } from "@/types"

const NAV_ITEMS = [
  { href: "/tracker",    label: "Tracker",    icon: Table2,        roles: ["creator", "lead", "leadership", "admin"] as Role[] },
  { href: "/calendar",   label: "Calendar",   icon: CalendarDays,  roles: ["creator", "lead", "leadership", "admin"] as Role[] },
  { href: "/dashboard",  label: "Dashboard",  icon: BarChart3,     roles: ["creator", "lead", "leadership", "admin"] as Role[] },
  { href: "/leadership", label: "Leadership", icon: Crown,         roles: ["lead", "admin"] as Role[] },
  { href: "/settings",   label: "Settings",   icon: Settings,      roles: ["creator", "lead", "leadership", "admin"] as Role[] },
]

export function DesktopSidebar() {
  const pathname = usePathname()
  const { mockUser } = useMockUser()
  const { theme, setTheme } = useTheme()

  const visible = NAV_ITEMS.filter((item) => item.roles.includes(mockUser.role))

  return (
    <aside className="hidden md:flex flex-col w-56 shrink-0 h-screen sticky top-0 bg-sidebar border-r border-sidebar-border">
      {/* Wordmark */}
      <div className="px-5 py-5 border-b border-sidebar-border">
        <span className="font-semibold text-lg tracking-tight text-foreground">Billboard</span>
        <span className="block text-xs text-muted-foreground mt-0.5">Paking Duck</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {visible.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/")
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/60"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Dark mode toggle */}
      <div className="px-3 pb-5">
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/60 w-full transition-colors"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </button>
      </div>
    </aside>
  )
}
