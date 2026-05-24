"use client"

import { useMockUser } from "@/context/mock-user-context"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Role } from "@/types"

const ROLE_COLORS: Record<Role, string> = {
  admin:      "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  lead:       "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  leadership: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  creator:    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
}

export function MockUserSwitcher() {
  const { mockUser, setMockUser, allUsers } = useMockUser()

  return (
    <div className="flex items-center gap-2">
      <span className="bg-amber-50 border border-amber-200 text-amber-700 text-xs rounded-full px-3 py-1 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-400">
        Preview mode
      </span>
      <Select value={mockUser.id} onValueChange={(id) => {
        const user = allUsers.find((u) => u.id === id)
        if (user) setMockUser(user)
      }}>
        <SelectTrigger className="h-8 w-auto gap-2 border-border bg-background text-sm" data-testid="select-mock-user">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {allUsers.map((user) => (
            <SelectItem key={user.id} value={user.id}>
              <span className="flex items-center gap-2">
                {user.display_name}
                <span className={`text-xs rounded-full px-2 py-0.5 font-medium ${ROLE_COLORS[user.role]}`}>
                  {user.role}
                </span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
