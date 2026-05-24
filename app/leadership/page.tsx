"use client"

import { useEffect, useState } from "react"
import { AppShell } from "@/components/app-shell"
import { StatCard } from "@/components/dashboard/stat-card"
import { useMockUser } from "@/context/mock-user-context"
import storage from "@/lib/storage"
import { IdeaStatusBadge } from "@/components/tracker/status-badges"
import { CONTENT_TYPE_LABELS } from "@/components/tracker/labels"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts"
import type { BigIdea, ContentAsset, User } from "@/types"

function startOfMonth(): Date {
  const d = new Date(); d.setDate(1); d.setHours(0, 0, 0, 0); return d
}

export default function LeadershipPage() {
  const { mockUser } = useMockUser()
  const [ideas,  setIdeas]  = useState<BigIdea[]>([])
  const [assets, setAssets] = useState<ContentAsset[]>([])
  const [users,  setUsers]  = useState<User[]>([])

  useEffect(() => {
    setIdeas(storage.getBigIdeas())
    setAssets(storage.getContentAssets())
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

  const monthStart = startOfMonth()
  const activeAssets = assets.filter((a) => !a.deleted)
  const activeIdeas  = ideas.filter((i) => !i.deleted)

  const publishedMTD = activeAssets.filter(
    (a) => a.status === "published" && a.publish_date && new Date(a.publish_date) >= monthStart
  )
  const inProgress = activeAssets.filter((a) => !["published","archived","backlog"].includes(a.status))
  const activeIdeaCount = activeIdeas.filter((i) => i.status === "active").length

  // Bar chart: output per creator (assets owned)
  const chartData = users
    .filter((u) => u.role === "creator")
    .map((u, i) => ({
      name:  u.display_name,
      count: activeAssets.filter((a) => a.current_owner === u.id).length,
      color: ["#3b82f6","#22c55e","#2dd4bf","#f59e0b","#f97316"][i % 5],
    }))

  // Published assets sorted by publish date
  const publishedSorted = activeAssets
    .filter((a) => a.status === "published" && a.publish_date)
    .sort((a, b) => b.publish_date!.localeCompare(a.publish_date!))
    .slice(0, 15)

  const userMap = Object.fromEntries(users.map((u) => [u.id, u]))

  return (
    <AppShell>
      <div className="px-4 md:px-8 py-6 space-y-8">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Leadership View</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Read-only summary of team content production.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="Active Big Ideas"    value={activeIdeaCount} />
          <StatCard label="Assets Published MTD" value={publishedMTD.length} />
          <StatCard label="In Production"        value={inProgress.length} />
        </div>

        {/* Output per creator bar chart */}
        <div className="bg-card border border-border rounded-xl shadow-sm p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Assets by Creator (current owner)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} layout="vertical" barSize={20}>
              <XAxis type="number" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={90} />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid var(--border)", background: "var(--card)" }}
                cursor={{ fill: "var(--muted)", opacity: 0.5 }}
              />
              <Bar dataKey="count" name="Assets" radius={[0, 4, 4, 0]}>
                {chartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Big Ideas status */}
        <div>
          <h2 className="text-sm font-semibold text-foreground mb-3">Big Ideas</h2>
          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Title</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Pillar</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Strategist</th>
                  <th className="text-center px-4 py-3 text-xs font-medium text-muted-foreground">Assets</th>
                </tr>
              </thead>
              <tbody>
                {activeIdeas.map((idea) => (
                  <tr key={idea.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 font-medium text-foreground max-w-[260px] truncate">{idea.title}</td>
                    <td className="px-4 py-3"><IdeaStatusBadge status={idea.status} /></td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{idea.content_pillar}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{userMap[idea.strategist_owner]?.display_name ?? "—"}</td>
                    <td className="px-4 py-3 text-center text-sm font-semibold text-foreground">
                      {activeAssets.filter((a) => a.big_idea_id === idea.id).length}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Published assets */}
        <div>
          <h2 className="text-sm font-semibold text-foreground mb-3">Published Content</h2>
          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Title</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Type</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Owner</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Publish Date</th>
                </tr>
              </thead>
              <tbody>
                {publishedSorted.length === 0 && (
                  <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground text-sm">No published content yet.</td></tr>
                )}
                {publishedSorted.map((a) => (
                  <tr key={a.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 font-medium text-foreground max-w-[260px] truncate">{a.content_title}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{CONTENT_TYPE_LABELS[a.content_type]}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs whitespace-nowrap">
                      {a.current_owner ? (userMap[a.current_owner]?.display_name ?? "—") : "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs whitespace-nowrap">{a.publish_date ?? "—"}</td>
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
