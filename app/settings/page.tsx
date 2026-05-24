"use client"

import { useEffect, useState } from "react"
import { AppShell } from "@/components/app-shell"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useMockUser } from "@/context/mock-user-context"
import storage from "@/lib/storage"
import { formatInTz } from "@/lib/utils"
import { toast } from "sonner"
import type { User, Role } from "@/types"

const ROLES: Role[] = ["creator", "lead", "leadership", "admin"]

export default function SettingsPage() {
  const { mockUser } = useMockUser()
  const [users, setUsers] = useState<User[]>([])

  function load() {
    setUsers(storage.getUsers())
  }

  useEffect(() => { load() }, [])

  function handleRoleChange(userId: string, role: Role) {
    const user = storage.getUser(userId)
    if (!user) return
    storage.saveUser({ ...user, role })
    load()
    toast.success("Role updated")
  }

  function handleReset() {
    storage.seed(true)
    load()
    toast.success("Demo data reset")
  }

  return (
    <AppShell>
      <div className="px-4 md:px-8 py-6 space-y-8 max-w-3xl">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage users and scaffold configuration.</p>
        </div>

        {/* User Management — admin only */}
        {mockUser.role === "admin" && (
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-foreground">Team Members</h2>
            <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Name</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Role</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Timezone</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-border last:border-0">
                      <td className="px-4 py-3 font-medium text-foreground">{user.display_name}</td>
                      <td className="px-4 py-3">
                        <Select
                          value={user.role}
                          onValueChange={(v) => handleRoleChange(user.id, v as Role)}
                        >
                          <SelectTrigger className="h-7 w-32 text-xs" data-testid={`select-role-${user.id}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ROLES.map((r) => (
                              <SelectItem key={r} value={r} className="text-xs capitalize">{r}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{user.timezone}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">
                        {formatInTz(user.created_at, mockUser.timezone)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Reset Demo Data — visible to all */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground">Demo Data</h2>
          <div className="bg-card border border-border rounded-xl shadow-sm p-5 space-y-3">
            <p className="text-sm text-muted-foreground">
              Reset all localStorage data to the original seed data — 3 Big Ideas, 9 Content Assets, 22 Tasks, and 7 users. Useful after review sessions.
            </p>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" data-testid="button-reset-demo">
                  Reset to Demo Data
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reset demo data?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will wipe all existing Big Ideas, Content Assets, Tasks, and users, then restore the original seed data.
                    This cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleReset} data-testid="button-confirm-reset">
                    Reset
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </section>

        {/* Phase 2 Note */}
        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-foreground">Phase 2 Migration</h2>
          <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
            <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
              <span className="font-semibold">Scaffold mode active.</span> All data is stored in localStorage
              under the <code className="font-mono bg-amber-100 dark:bg-amber-900/30 px-1 rounded">billboard:</code> key prefix.
              In Phase 2, <code className="font-mono bg-amber-100 dark:bg-amber-900/30 px-1 rounded">lib/storage.ts</code> will
              be replaced with Supabase calls. Lark OAuth and Lovable UI will be added on top.
            </p>
          </div>
        </section>
      </div>
    </AppShell>
  )
}
