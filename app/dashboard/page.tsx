"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { AppShell } from "@/components/app-shell"
import { StatCard } from "@/components/dashboard/stat-card"
import { useMockUser } from "@/context/mock-user-context"
import storage from "@/lib/storage"
import { getInitials, cn } from "@/lib/utils"
import { IdeaStatusBadge, AssetStatusBadge, TaskStatusBadge } from "@/components/tracker/status-badges"
import { CONTENT_TYPE_LABELS, CHANNEL_LABELS, TASK_STAGE_LABELS } from "@/components/tracker/labels"
import type { BigIdea, ContentAsset, ContentTask, User } from "@/types"

function startOfMonth(): Date {
  const d = new Date(); d.setDate(1); d.setHours(0, 0, 0, 0); return d
}

// ── Creator view ──────────────────────────────────────────────────────────────
function CreatorView({ user, assets, tasks, users }: {
  user: User; assets: ContentAsset[]; tasks: ContentTask[]; users: Record<string, User>
}) {
  const myAssets = assets.filter((a) => !a.deleted && a.current_owner === user.id)
  const myTasks  = tasks.filter((t) => t.assignee_id === user.id && t.status !== "done")
  const doneTasks= tasks.filter((t) => t.assignee_id === user.id && t.status === "done")
  const publishedAssets = myAssets.filter((a) => a.status === "published")

  const recent = myAssets
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 8)

  return (
    <div className="px-4 md:px-8 py-6 space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-foreground">My Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Your content assets and open tasks.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Assets"   value={myAssets.filter((a) => a.status !== "published" && a.status !== "archived").length} sub="currently owned by you" />
        <StatCard label="Published"       value={publishedAssets.length} sub="all time" />
        <StatCard label="Open Tasks"      value={myTasks.length} sub="assigned to you" />
        <StatCard label="Tasks Completed" value={doneTasks.length} sub="all time" />
      </div>

      {/* Open tasks */}
      {myTasks.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-foreground mb-3">My Open Tasks</h2>
          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Task</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Stage</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Due</th>
                </tr>
              </thead>
              <tbody>
                {myTasks.map((t) => (
                  <tr key={t.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 font-medium text-foreground">{t.task_title}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{TASK_STAGE_LABELS[t.stage]}</td>
                    <td className="px-4 py-3"><TaskStatusBadge status={t.status} /></td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{t.due_date ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* My assets */}
      <div>
        <h2 className="text-sm font-semibold text-foreground mb-3">My Active Assets</h2>
        {recent.length === 0 ? (
          <div className="rounded-xl border border-border bg-card shadow-sm p-8 text-center text-muted-foreground text-sm">
            No active assets assigned to you.
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Title</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Type</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Due</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((a) => (
                  <tr key={a.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground max-w-[260px]">
                      <Link href={`/tracker/${a.big_idea_id}`} className="hover:text-primary transition-colors line-clamp-1">
                        {a.content_title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{CONTENT_TYPE_LABELS[a.content_type]}</td>
                    <td className="px-4 py-3 whitespace-nowrap"><AssetStatusBadge status={a.status} /></td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{a.due_date ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Leadership view ───────────────────────────────────────────────────────────
function LeadershipView({ ideas, assets }: { ideas: BigIdea[]; assets: ContentAsset[] }) {
  const monthStart = startOfMonth()
  const activeIdeas = ideas.filter((i) => !i.deleted)
  const activeAssets = assets.filter((a) => !a.deleted)

  const publishedMTD = activeAssets.filter(
    (a) => a.status === "published" && a.publish_date && new Date(a.publish_date) >= monthStart
  )
  const inProgress = activeAssets.filter((a) => a.status !== "published" && a.status !== "archived" && a.status !== "backlog")

  return (
    <div className="px-4 md:px-8 py-6 space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Leadership View</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Read-only summary of content production.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Active Big Ideas" value={activeIdeas.filter((i) => i.status === "active").length} />
        <StatCard label="Assets Published MTD" value={publishedMTD.length} />
        <StatCard label="Assets In Progress" value={inProgress.length} />
      </div>

      <div>
        <h2 className="text-sm font-semibold text-foreground mb-3">Big Ideas Overview</h2>
        <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Big Idea</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Status</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Pillar</th>
                <th className="text-center px-4 py-3 text-xs font-medium text-muted-foreground">Assets</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Goal Date</th>
              </tr>
            </thead>
            <tbody>
              {activeIdeas.map((idea) => {
                const count = activeAssets.filter((a) => a.big_idea_id === idea.id).length
                return (
                  <tr key={idea.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 font-medium text-foreground">{idea.title}</td>
                    <td className="px-4 py-3"><IdeaStatusBadge status={idea.status} /></td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{idea.content_pillar}</td>
                    <td className="px-4 py-3 text-center text-sm font-semibold text-foreground">{count}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{idea.publish_goal_date ?? "—"}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ── Lead / Admin view ─────────────────────────────────────────────────────────
function LeadView({ ideas, assets, tasks, users }: {
  ideas: BigIdea[]; assets: ContentAsset[]; tasks: ContentTask[]; users: User[]
}) {
  const monthStart = startOfMonth()
  const activeAssets = assets.filter((a) => !a.deleted)
  const activeIdeas  = ideas.filter((i) => !i.deleted)

  const publishedMTD  = activeAssets.filter((a) => a.status === "published" && a.publish_date && new Date(a.publish_date) >= monthStart)
  const inProgress    = activeAssets.filter((a) => !["published","archived","backlog"].includes(a.status))
  const openTasks     = tasks.filter((t) => t.status !== "done")
  const blockedTasks  = tasks.filter((t) => t.status === "blocked")

  const userMap = Object.fromEntries(users.map((u) => [u.id, u]))

  // Output by creator (current_owner)
  const creatorRows = users.filter((u) => u.role === "creator").map((u) => ({
    user: u,
    total:     activeAssets.filter((a) => a.current_owner === u.id).length,
    published: activeAssets.filter((a) => a.current_owner === u.id && a.status === "published").length,
    openTasks: tasks.filter((t) => t.assignee_id === u.id && t.status !== "done").length,
  }))

  return (
    <div className="px-4 md:px-8 py-6 space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Output Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Production overview across all Big Ideas and assets.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Assets Published MTD" value={publishedMTD.length} />
        <StatCard label="In Production"        value={inProgress.length} />
        <StatCard label="Open Tasks"           value={openTasks.length} sub={blockedTasks.length > 0 ? `${blockedTasks.length} blocked` : undefined} />
        <StatCard label="Active Big Ideas"     value={activeIdeas.filter((i) => i.status === "active").length} />
      </div>

      {/* Output by creator */}
      <div>
        <h2 className="text-sm font-semibold text-foreground mb-3">Output by Creator</h2>
        <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Creator</th>
                <th className="text-center px-4 py-3 text-xs font-medium text-muted-foreground">Total Assets</th>
                <th className="text-center px-4 py-3 text-xs font-medium text-muted-foreground">Published</th>
                <th className="text-center px-4 py-3 text-xs font-medium text-muted-foreground">Open Tasks</th>
              </tr>
            </thead>
            <tbody>
              {creatorRows.map(({ user, total, published, openTasks: ot }) => (
                <tr key={user.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-2">
                      <span className="inline-flex h-6 w-6 rounded-full bg-primary/10 text-primary items-center justify-center text-[10px] font-semibold shrink-0">
                        {getInitials(user.display_name)}
                      </span>
                      <span className="font-medium text-foreground">{user.display_name}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-muted-foreground">{total || "—"}</td>
                  <td className="px-4 py-3 text-center text-muted-foreground">{published || "—"}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={cn("font-medium", ot > 0 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground")}>
                      {ot || "—"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent assets in review / QA */}
      {(() => {
        const needsReview = activeAssets.filter((a) => a.status === "review").slice(0, 8)
        if (needsReview.length === 0) return null
        return (
          <div>
            <h2 className="text-sm font-semibold text-foreground mb-3">Needs Review ({needsReview.length})</h2>
            <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Asset</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Type</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Owner</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Due</th>
                  </tr>
                </thead>
                <tbody>
                  {needsReview.map((a) => (
                    <tr key={a.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground max-w-[260px]">
                        <Link href={`/tracker/${a.big_idea_id}`} className="hover:text-primary transition-colors line-clamp-1">
                          {a.content_title}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{CONTENT_TYPE_LABELS[a.content_type]}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                        {a.current_owner ? (userMap[a.current_owner]?.display_name ?? "—") : "—"}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{a.due_date ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      })()}
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { mockUser } = useMockUser()
  const [ideas,  setIdeas]  = useState<BigIdea[]>([])
  const [assets, setAssets] = useState<ContentAsset[]>([])
  const [tasks,  setTasks]  = useState<ContentTask[]>([])
  const [users,  setUsers]  = useState<User[]>([])

  useEffect(() => {
    setIdeas(storage.getBigIdeas())
    setAssets(storage.getContentAssets())
    setTasks(storage.getContentTasks())
    setUsers(storage.getUsers())
  }, [])

  const userMap = Object.fromEntries(users.map((u) => [u.id, u]))

  return (
    <AppShell>
      {mockUser.role === "creator" && (
        <CreatorView user={mockUser} assets={assets} tasks={tasks} users={userMap} />
      )}
      {mockUser.role === "leadership" && (
        <LeadershipView ideas={ideas} assets={assets} />
      )}
      {(mockUser.role === "lead" || mockUser.role === "admin") && (
        <LeadView ideas={ideas} assets={assets} tasks={tasks} users={users} />
      )}
    </AppShell>
  )
}
