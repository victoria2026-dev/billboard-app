"use client"

import { useEffect, useState } from "react"
import { AppShell } from "@/components/app-shell"
import { StatCard } from "@/components/dashboard/stat-card"
import { OutputTable } from "@/components/dashboard/output-table"
import { StageChart } from "@/components/dashboard/stage-chart"
import { useMockUser } from "@/context/mock-user-context"
import storage from "@/lib/storage"
import { formatInTz } from "@/lib/utils"
import type { ContentRecord, User } from "@/types"

function startOfMonth(): Date {
  const d = new Date()
  d.setDate(1)
  d.setHours(0, 0, 0, 0)
  return d
}

export default function DashboardPage() {
  const { mockUser } = useMockUser()
  const [records, setRecords] = useState<ContentRecord[]>([])
  const [users, setUsers] = useState<User[]>([])

  useEffect(() => {
    setRecords(storage.getRecords())
    setUsers(storage.getUsers())
  }, [])

  if (mockUser.role !== "lead" && mockUser.role !== "admin") {
    return (
      <AppShell>
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground gap-2">
          <p className="text-base font-medium">Insufficient permissions</p>
          <p className="text-sm">This page is available to leads and admins.</p>
        </div>
      </AppShell>
    )
  }

  const active = records.filter((r) => !r.deleted)
  const monthStart = startOfMonth()
  const publishedMTD = active.filter(
    (r) => r.stage === "published" && r.stage_completed_at && new Date(r.stage_completed_at) >= monthStart
  )
  const inProgress = active.filter((r) => r.stage !== "published")

  const creatorOutput = users
    .filter((u) => u.role === "creator" || u.role === "lead")
    .map((u) => ({
      user: u,
      count: active.filter((r) => r.assignee_id === u.id && r.stage === "published").length,
    }))
    .sort((a, b) => b.count - a.count)

  const topCreator = creatorOutput[0]

  const publishedWithDates = active.filter(
    (r) => r.stage === "published" && r.stage_completed_at && r.created_at
  )
  const avgDays = publishedWithDates.length
    ? Math.round(
        publishedWithDates.reduce((sum, r) => {
          const created = new Date(r.created_at).getTime()
          const completed = new Date(r.stage_completed_at!).getTime()
          return sum + (completed - created) / (1000 * 60 * 60 * 24)
        }, 0) / publishedWithDates.length
      )
    : null

  const recentPublished = active
    .filter((r) => r.stage === "published" && r.stage_completed_at)
    .sort((a, b) => new Date(b.stage_completed_at!).getTime() - new Date(a.stage_completed_at!).getTime())
    .slice(0, 10)

  const userMap = Object.fromEntries(users.map((u) => [u.id, u]))

  return (
    <AppShell>
      <div className="px-4 md:px-8 py-6 space-y-8">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Output Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Month-to-date production overview.</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Published MTD" value={publishedMTD.length} />
          <StatCard label="In Progress" value={inProgress.length} />
          <StatCard
            label="Top Producer"
            value={topCreator?.user.display_name ?? "—"}
            sub={topCreator ? `${topCreator.count} published` : undefined}
          />
          <StatCard
            label="Avg Days to Publish"
            value={avgDays !== null ? `${avgDays}d` : "—"}
            sub={publishedWithDates.length ? `across ${publishedWithDates.length} items` : undefined}
          />
        </div>

        {/* Chart + Table */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <StageChart records={active} />
          <OutputTable records={active} users={users} />
        </div>

        {/* Published List */}
        <div>
          <h2 className="text-sm font-semibold text-foreground mb-3">Recent Published</h2>
          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Title</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Assignee</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Published</th>
                </tr>
              </thead>
              <tbody>
                {recentPublished.map((r) => (
                  <tr key={r.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 font-medium text-foreground">{r.title}</td>
                    <td className="px-4 py-3 text-muted-foreground">{userMap[r.assignee_id]?.display_name ?? "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatInTz(r.stage_completed_at!, mockUser.timezone)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
