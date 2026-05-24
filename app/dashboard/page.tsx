"use client"

import { useEffect, useState } from "react"
import { AppShell } from "@/components/app-shell"
import { StatCard } from "@/components/dashboard/stat-card"
import { OutputTable } from "@/components/dashboard/output-table"
import { StageChart } from "@/components/dashboard/stage-chart"
import { CreatorDashboard } from "@/components/dashboard/creator-dashboard"
import { useMockUser } from "@/context/mock-user-context"
import storage from "@/lib/storage"
import { formatInTz, getStageAssignee } from "@/lib/utils"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts"
import type { ContentRecord, User } from "@/types"

function startOfMonth(): Date {
  const d = new Date()
  d.setDate(1)
  d.setHours(0, 0, 0, 0)
  return d
}

// ── Leadership view ────────────────────────────────────────────────────────
function LeadershipView({ records, users }: { records: ContentRecord[]; users: User[] }) {
  const { mockUser } = useMockUser()
  const active = records.filter((r) => !r.deleted)
  const monthStart = startOfMonth()

  const publishedMTD = active.filter(
    (r) => r.stage === "published" && r.stage_completed_at && new Date(r.stage_completed_at) >= monthStart
  )
  const inProgress = active.filter((r) => r.stage !== "published")
  const activeMembers = new Set(active.map((r) => r.assignee_id)).size

  const chartData = users
    .filter((u) => u.role === "creator")
    .map((u, i) => ({
      name: u.display_name,
      count: active.filter((r) => r.assignee_id === u.id).length,
      color: ["#3b82f6", "#22c55e", "#2dd4bf", "#f59e0b", "#f97316"][i % 5],
    }))

  const publishedSorted = active
    .filter((r) => r.stage === "published" && r.stage_completed_at)
    .sort((a, b) => new Date(b.stage_completed_at!).getTime() - new Date(a.stage_completed_at!).getTime())

  const userMap = Object.fromEntries(users.map((u) => [u.id, u]))

  return (
    <div className="px-4 md:px-8 py-6 space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Leadership View</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Read-only summary of team content production.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Published MTD" value={publishedMTD.length} />
        <StatCard label="In Progress" value={inProgress.length} />
        <StatCard label="Active Members" value={activeMembers} />
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4">Output by Member (all time)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} layout="vertical" barSize={20}>
            <XAxis type="number" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={80} />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid var(--border)", background: "var(--card)" }}
              cursor={{ fill: "var(--muted)", opacity: 0.5 }}
            />
            <Bar dataKey="count" name="Records" radius={[0, 4, 4, 0]}>
              {chartData.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-foreground mb-3">Published Content</h2>
        <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Title</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Assignee</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Published Date</th>
              </tr>
            </thead>
            <tbody>
              {publishedSorted.length === 0 && (
                <tr><td colSpan={3} className="px-4 py-8 text-center text-muted-foreground text-sm">No published content yet.</td></tr>
              )}
              {publishedSorted.map((r) => (
                <tr key={r.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 font-medium text-foreground">{r.title}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {userMap[getStageAssignee(r, "published")]?.display_name ?? "—"}
                  </td>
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
  )
}

// ── Lead / Admin view ──────────────────────────────────────────────────────
function LeadView({ records, users }: { records: ContentRecord[]; users: User[] }) {
  const { mockUser } = useMockUser()
  const active = records.filter((r) => !r.deleted)
  const monthStart = startOfMonth()

  const publishedMTD = active.filter(
    (r) => r.stage === "published" && r.stage_completed_at && new Date(r.stage_completed_at) >= monthStart
  )
  const inProgress = active.filter((r) => r.stage !== "published")

  const creatorOutput = users
    .filter((u) => u.role === "creator")
    .map((u) => ({
      user: u,
      count: active.filter((r) => getStageAssignee(r, "published") === u.id && r.stage === "published").length,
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
    <div className="px-4 md:px-8 py-6 space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Output Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Month-to-date production overview.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Published MTD" value={publishedMTD.length} />
        <StatCard label="In Progress" value={inProgress.length} />
        <StatCard
          label="Top Producer"
          value={topCreator?.user.display_name ?? "—"}
          sub={topCreator?.count ? `${topCreator.count} published` : undefined}
        />
        <StatCard
          label="Avg Days to Publish"
          value={avgDays !== null ? `${avgDays}d` : "—"}
          sub={publishedWithDates.length ? `across ${publishedWithDates.length} items` : undefined}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <StageChart records={active} />
        <OutputTable records={active} users={users} />
      </div>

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
                  <td className="px-4 py-3 text-muted-foreground">
                    {userMap[getStageAssignee(r, "published")]?.display_name ?? "—"}
                  </td>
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
  )
}

// ── Page ───────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { mockUser } = useMockUser()
  const [records, setRecords] = useState<ContentRecord[]>([])
  const [users, setUsers] = useState<User[]>([])

  useEffect(() => {
    setRecords(storage.getRecords())
    setUsers(storage.getUsers())
  }, [])

  const userMap = Object.fromEntries(users.map((u) => [u.id, u]))

  return (
    <AppShell>
      {mockUser.role === "creator" && (
        <CreatorDashboard user={mockUser} records={records} userMap={userMap} />
      )}
      {mockUser.role === "leadership" && (
        <LeadershipView records={records} users={users} />
      )}
      {(mockUser.role === "lead" || mockUser.role === "admin") && (
        <LeadView records={records} users={users} />
      )}
    </AppShell>
  )
}
