"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Plus, ArrowRight } from "lucide-react"
import { AppShell } from "@/components/app-shell"
import { Button } from "@/components/ui/button"
import { IdeaStatusBadge, AssetStatusBadge, TaskStatusBadge, PriorityBadge } from "@/components/tracker/status-badges"
import { CONTENT_TYPE_LABELS, CHANNEL_LABELS, TASK_STAGE_LABELS } from "@/components/tracker/labels"
import storage from "@/lib/storage"
import { relativeTime, getInitials, cn } from "@/lib/utils"
import type { BigIdea, ContentAsset, ContentTask, User } from "@/types"

const TABS = ["Ideas", "Assets", "Tasks"] as const
type Tab = typeof TABS[number]

// ── Ideas Table ───────────────────────────────────────────────────────────────
function IdeasTable({ ideas, assets, tasks, users }: {
  ideas: BigIdea[]
  assets: ContentAsset[]
  tasks: ContentTask[]
  users: User[]
}) {
  const userMap = Object.fromEntries(users.map((u) => [u.id, u]))
  const active = ideas.filter((i) => !i.deleted).sort((a, b) =>
    new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  )

  if (active.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <p className="text-sm">No Big Ideas yet. Create your first one.</p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Big Idea</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Status</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Pillar</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Strategist</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Assets</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Open Tasks</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Goal Date</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Priority</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {active.map((idea) => {
              const ideaAssets = assets.filter((a) => a.big_idea_id === idea.id && !a.deleted)
              const ideaAssetIds = new Set(ideaAssets.map((a) => a.id))
              const openTasks = tasks.filter((t) => ideaAssetIds.has(t.asset_id) && t.status !== "done")
              const nextDue = ideaAssets
                .filter((a) => a.due_date)
                .sort((a, b) => a.due_date!.localeCompare(b.due_date!))
                [0]?.due_date

              return (
                <tr
                  key={idea.id}
                  className="group/row border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                >
                  <td className="px-4 py-3 max-w-[280px]">
                    <Link
                      href={`/tracker/${idea.id}`}
                      className="font-medium text-foreground hover:text-primary transition-colors flex items-center gap-1 line-clamp-1"
                    >
                      {idea.title}
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-0 -translate-x-1 group-hover/row:opacity-100 group-hover/row:translate-x-0 transition-all" />
                    </Link>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <IdeaStatusBadge status={idea.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{idea.content_pillar}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {userMap[idea.strategist_owner] ? (
                      <span className="flex items-center gap-1.5">
                        <span className="inline-flex h-6 w-6 rounded-full bg-primary/10 text-primary items-center justify-center text-[10px] font-semibold shrink-0">
                          {getInitials(userMap[idea.strategist_owner].display_name)}
                        </span>
                        <span className="text-sm text-foreground">{userMap[idea.strategist_owner].display_name}</span>
                      </span>
                    ) : <span className="text-muted-foreground text-xs">—</span>}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="text-sm font-semibold text-foreground">{ideaAssets.length}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={cn("text-sm font-semibold", openTasks.length > 0 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground")}>
                      {openTasks.length}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                    {nextDue ?? (idea.publish_goal_date ?? "—")}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <PriorityBadge priority={idea.priority} />
                  </td>
                  <td className="px-4 py-3" />
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── Assets Table ──────────────────────────────────────────────────────────────
function AssetsTable({ assets, ideas, users }: {
  assets: ContentAsset[]
  ideas: BigIdea[]
  users: User[]
}) {
  const userMap  = Object.fromEntries(users.map((u) => [u.id, u]))
  const ideaMap  = Object.fromEntries(ideas.map((i) => [i.id, i]))
  const active   = assets.filter((a) => !a.deleted).sort((a, b) =>
    new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  )

  if (active.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <p className="text-sm">No content assets yet. Add them inside a Big Idea.</p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Content Title</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Big Idea</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Type</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Channel</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Status</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Current Owner</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Due</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Publish</th>
            </tr>
          </thead>
          <tbody>
            {active.map((asset) => {
              const idea = ideaMap[asset.big_idea_id]
              const owner = asset.current_owner ? userMap[asset.current_owner] : null
              return (
                <tr key={asset.id} className="group/row border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 max-w-[240px]">
                    <Link
                      href={`/tracker/${asset.big_idea_id}`}
                      className="font-medium text-foreground hover:text-primary transition-colors line-clamp-1"
                    >
                      {asset.content_title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 max-w-[180px]">
                    {idea ? (
                      <Link href={`/tracker/${idea.id}`} className="text-xs text-muted-foreground hover:text-primary line-clamp-1 transition-colors">
                        {idea.title}
                      </Link>
                    ) : <span className="text-xs text-muted-foreground">—</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{CONTENT_TYPE_LABELS[asset.content_type]}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{CHANNEL_LABELS[asset.channel]}</td>
                  <td className="px-4 py-3 whitespace-nowrap"><AssetStatusBadge status={asset.status} /></td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {owner
                      ? <span className="flex items-center gap-1.5">
                          <span className="inline-flex h-5 w-5 rounded-full bg-primary/10 text-primary items-center justify-center text-[9px] font-semibold shrink-0">
                            {getInitials(owner.display_name)}
                          </span>
                          <span className="text-xs text-foreground">{owner.display_name}</span>
                        </span>
                      : <span className="text-xs text-muted-foreground">—</span>
                    }
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{asset.due_date ?? "—"}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{asset.publish_date ?? "—"}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── Tasks Table ───────────────────────────────────────────────────────────────
function TasksTable({ tasks, assets, ideas, users }: {
  tasks: ContentTask[]
  assets: ContentAsset[]
  ideas: BigIdea[]
  users: User[]
}) {
  const userMap  = Object.fromEntries(users.map((u) => [u.id, u]))
  const assetMap = Object.fromEntries(assets.map((a) => [a.id, a]))
  const ideaMap  = Object.fromEntries(ideas.map((i) => [i.id, i]))

  const sorted = [...tasks].sort((a, b) =>
    new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  )

  if (sorted.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <p className="text-sm">No tasks yet. Add them inside a Content Asset.</p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Task</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Content Asset</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Big Idea</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Stage</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Assignee</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Status</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Due</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((task) => {
              const asset = assetMap[task.asset_id]
              const idea  = asset ? ideaMap[asset.big_idea_id] : null
              const user  = task.assignee_id ? userMap[task.assignee_id] : null
              return (
                <tr key={task.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 max-w-[220px]">
                    <span className="font-medium text-foreground line-clamp-1">{task.task_title}</span>
                  </td>
                  <td className="px-4 py-3 max-w-[200px]">
                    {asset ? (
                      <Link href={`/tracker/${asset.big_idea_id}`} className="text-xs text-muted-foreground hover:text-primary line-clamp-1 transition-colors">
                        {asset.content_title}
                      </Link>
                    ) : <span className="text-xs text-muted-foreground">—</span>}
                  </td>
                  <td className="px-4 py-3 max-w-[180px]">
                    {idea ? (
                      <Link href={`/tracker/${idea.id}`} className="text-xs text-muted-foreground hover:text-primary line-clamp-1 transition-colors">
                        {idea.title}
                      </Link>
                    ) : <span className="text-xs text-muted-foreground">—</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{TASK_STAGE_LABELS[task.stage]}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {user
                      ? <span className="flex items-center gap-1.5">
                          <span className="inline-flex h-5 w-5 rounded-full bg-primary/10 text-primary items-center justify-center text-[9px] font-semibold shrink-0">
                            {getInitials(user.display_name)}
                          </span>
                          <span className="text-xs text-foreground">{user.display_name}</span>
                        </span>
                      : <span className="text-xs text-muted-foreground">—</span>
                    }
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap"><TaskStatusBadge status={task.status} /></td>
                  <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{task.due_date ?? "—"}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function TrackerPage() {
  const [activeTab, setActiveTab] = useState<Tab>("Ideas")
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

  const activeIdeas = ideas.filter((i) => !i.deleted)

  return (
    <AppShell>
      <div className="px-4 md:px-8 py-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Content Tracker</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {activeIdeas.length} big {activeIdeas.length === 1 ? "idea" : "ideas"} · {assets.filter(a => !a.deleted).length} assets · {tasks.length} tasks
            </p>
          </div>
          <Button asChild>
            <Link href="/tracker/new">
              <Plus className="h-4 w-4 mr-2" />
              New Big Idea
            </Link>
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-border">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px",
                activeTab === tab
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === "Ideas" && (
          <IdeasTable ideas={ideas} assets={assets} tasks={tasks} users={users} />
        )}
        {activeTab === "Assets" && (
          <AssetsTable assets={assets} ideas={ideas} users={users} />
        )}
        {activeTab === "Tasks" && (
          <TasksTable tasks={tasks} assets={assets} ideas={ideas} users={users} />
        )}
      </div>
    </AppShell>
  )
}
