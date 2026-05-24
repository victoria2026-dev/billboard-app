"use client"

import { useEffect, useState } from "react"
import { AppShell } from "@/components/app-shell"
import { StatCard } from "@/components/dashboard/stat-card"
import { useMockUser } from "@/context/mock-user-context"
import storage from "@/lib/storage"
import { formatInTz } from "@/lib/utils"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts"
import type { ContentRecord, User } from "@/types"

function startOfMonth(): Date {
  const d = new Date()
  d.setDate(1)
  d.setHours(0, 0, 0, 0)
  return d
}

export default function LeadershipPage() {
  const { mockUser } = useMockUser()
  const [records, setRecords] = useState<ContentRecord[]>([])
  const [users, setUsers] = useState<User[]>([])

  useEffect(() => {
    setRecords(storage.getRecords())
    setUsers(storage.getUsers())
  }, [])

  const allowed = ["leadership", "lead", "admin"]
  if (!allowed.includes(mockUser.role)) {
    return (
      <AppShell>
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground gap-2">
          <p className="text-base font-medium">Insufficient permissions</p>
          <p className="text-sm">This page is available to leadership, leads, and admins.</p>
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
  const activeMembers = new Set(active.map((r) => r.assignee_id)).size

  const chartData = users
    .filter((u) => u.role === "creator" || u.role === "lead")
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
    <AppShell>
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

        {/* Output per member */}
        <div className="bg-card border border-border rounded-xl shadow-sm p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Output by Member (current month)</h3>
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

        {/* Published table */}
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
