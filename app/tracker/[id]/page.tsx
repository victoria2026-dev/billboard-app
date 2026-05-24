"use client"

import { useEffect, useState, useCallback } from "react"
import { useParams, useSearchParams, useRouter } from "next/navigation"
import { ArrowLeft, Pencil, Trash2, Plus, Sparkles, ChevronDown, ChevronRight } from "lucide-react"
import { AppShell } from "@/components/app-shell"
import { BigIdeaForm } from "@/components/tracker/big-idea-form"
import { AssetDialog } from "@/components/tracker/asset-dialog"
import { TaskDialog } from "@/components/tracker/task-dialog"
import { GenerateModal } from "@/components/tracker/generate-modal"
import { IdeaStatusBadge, AssetStatusBadge, TaskStatusBadge, PriorityBadge } from "@/components/tracker/status-badges"
import { CONTENT_TYPE_LABELS, CHANNEL_LABELS, TASK_STAGE_LABELS, ASSET_STATUS_LABELS } from "@/components/tracker/labels"
import { Button } from "@/components/ui/button"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useMockUser } from "@/context/mock-user-context"
import storage from "@/lib/storage"
import { relativeTime, getInitials, cn } from "@/lib/utils"
import { toast } from "sonner"
import type { BigIdea, ContentAsset, ContentTask, User } from "@/types"

// ── Task row ──────────────────────────────────────────────────────────────────
function TaskRow({ task, users, onEdit, onDelete, canManage }: {
  task: ContentTask
  users: Record<string, User>
  onEdit: (t: ContentTask) => void
  onDelete: (id: string) => void
  canManage: boolean
}) {
  const assignee = task.assignee_id ? users[task.assignee_id] : null
  return (
    <div className="flex items-center gap-3 py-2.5 px-3 rounded-lg hover:bg-muted/40 group/task transition-colors">
      <TaskStatusBadge status={task.status} />
      <span className="text-xs text-muted-foreground w-28 shrink-0">{TASK_STAGE_LABELS[task.stage]}</span>
      <span className="text-sm text-foreground flex-1 min-w-0 truncate">{task.task_title}</span>
      {assignee
        ? <span className="flex items-center gap-1.5 shrink-0">
            <span className="inline-flex h-5 w-5 rounded-full bg-primary/10 text-primary items-center justify-center text-[9px] font-semibold">
              {getInitials(assignee.display_name)}
            </span>
            <span className="text-xs text-muted-foreground hidden sm:block">{assignee.display_name}</span>
          </span>
        : <span className="text-xs text-muted-foreground shrink-0">Unassigned</span>
      }
      {task.due_date && (
        <span className="text-xs text-muted-foreground shrink-0 hidden md:block">{task.due_date}</span>
      )}
      {canManage && (
        <div className="flex gap-1 opacity-0 group-hover/task:opacity-100 transition-opacity shrink-0">
          <button onClick={() => onEdit(task)} className="p-1 rounded hover:bg-muted transition-colors">
            <Pencil className="h-3 w-3 text-muted-foreground" />
          </button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button className="p-1 rounded hover:bg-muted transition-colors">
                <Trash2 className="h-3 w-3 text-muted-foreground" />
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this task?</AlertDialogTitle>
                <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => onDelete(task.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </div>
  )
}

// ── Asset Card ────────────────────────────────────────────────────────────────
function AssetCard({ asset, tasks, users, onEditAsset, onDeleteAsset, onAddTask, onEditTask, onDeleteTask, canManage }: {
  asset: ContentAsset
  tasks: ContentTask[]
  users: Record<string, User>
  onEditAsset: (a: ContentAsset) => void
  onDeleteAsset: (id: string) => void
  onAddTask: (assetId: string) => void
  onEditTask: (t: ContentTask) => void
  onDeleteTask: (id: string) => void
  canManage: boolean
}) {
  const [expanded, setExpanded] = useState(true)
  const owner = asset.current_owner ? users[asset.current_owner] : null

  return (
    <div className="border border-border rounded-xl overflow-hidden">
      {/* Asset header */}
      <div className="flex items-start gap-3 px-4 py-3 bg-card">
        <button onClick={() => setExpanded((e) => !e)} className="mt-0.5 shrink-0 text-muted-foreground hover:text-foreground transition-colors">
          {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-foreground leading-snug">{asset.content_title}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {CONTENT_TYPE_LABELS[asset.content_type]} · {CHANNEL_LABELS[asset.channel]}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <AssetStatusBadge status={asset.status} />
              <PriorityBadge priority={asset.priority} />
            </div>
          </div>
          <div className="flex items-center gap-4 mt-2 flex-wrap">
            {owner && (
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="inline-flex h-5 w-5 rounded-full bg-primary/10 text-primary items-center justify-center text-[9px] font-semibold">
                  {getInitials(owner.display_name)}
                </span>
                {owner.display_name}
              </span>
            )}
            {asset.due_date && (
              <span className="text-xs text-muted-foreground">Due {asset.due_date}</span>
            )}
            {asset.publish_date && (
              <span className="text-xs text-muted-foreground">Publish {asset.publish_date}</span>
            )}
            {asset.current_stage && (
              <span className="text-xs text-muted-foreground">Stage: {asset.current_stage}</span>
            )}
          </div>
        </div>
        {canManage && (
          <div className="flex gap-1 shrink-0">
            <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => onEditAsset(asset)}>
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive hover:text-destructive">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this asset?</AlertDialogTitle>
                  <AlertDialogDescription>
                    The asset and all its tasks will be removed. This cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => onDeleteAsset(asset.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </div>

      {/* Tasks */}
      {expanded && (
        <div className="border-t border-border bg-muted/20 px-4 py-3 space-y-0.5">
          {tasks.length === 0 ? (
            <p className="text-xs text-muted-foreground py-2 text-center">No tasks yet.</p>
          ) : (
            tasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                users={users}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
                canManage={canManage}
              />
            ))
          )}
          {canManage && (
            <button
              onClick={() => onAddTask(asset.id)}
              className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              <Plus className="h-3.5 w-3.5" /> Add Task
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// ── Detail view ───────────────────────────────────────────────────────────────
function IdeaDetail({ idea, onRefresh }: { idea: BigIdea; onRefresh: () => void }) {
  const { mockUser } = useMockUser()
  const router = useRouter()
  const [assets,  setAssets]  = useState<ContentAsset[]>([])
  const [tasks,   setTasks]   = useState<ContentTask[]>([])
  const [users,   setUsers]   = useState<Record<string, User>>({})

  const [assetDialog,    setAssetDialog]    = useState<{ open: boolean; asset?: ContentAsset }>({ open: false })
  const [taskDialog,     setTaskDialog]     = useState<{ open: boolean; assetId: string; task?: ContentTask }>({ open: false, assetId: "" })
  const [generateOpen,   setGenerateOpen]   = useState(false)

  const load = useCallback(() => {
    setAssets(storage.getContentAssets(idea.id))
    setTasks(storage.getContentTasks())
    const u = Object.fromEntries(storage.getUsers().map((u) => [u.id, u]))
    setUsers(u)
  }, [idea.id])

  useEffect(() => { load() }, [load])

  const canManage = mockUser.role !== "leadership"
  const canDelete = mockUser.role === "lead" || mockUser.role === "admin"

  function handleDeleteIdea() {
    storage.deleteBigIdea(idea.id)
    toast.success("Big Idea deleted")
    router.push("/tracker")
  }

  function handleDeleteAsset(id: string) {
    storage.deleteContentAsset(id)
    toast.success("Asset removed")
    load()
    onRefresh()
  }

  function handleDeleteTask(id: string) {
    storage.deleteContentTask(id)
    toast.success("Task removed")
    load()
  }

  const strategist = users[idea.strategist_owner]

  return (
    <div className="px-4 md:px-8 py-6 max-w-5xl space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Button variant="ghost" size="sm" onClick={() => router.push("/tracker")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-xl font-semibold text-foreground">{idea.title}</h1>
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <IdeaStatusBadge status={idea.status} />
              <PriorityBadge priority={idea.priority} />
              <span className="text-xs text-muted-foreground">{idea.content_pillar}</span>
              <span className="text-xs text-muted-foreground">·</span>
              <span className="text-xs text-muted-foreground">Updated {relativeTime(idea.updated_at)}</span>
            </div>
          </div>
        </div>
        {canManage && (
          <div className="flex gap-2 shrink-0">
            <Button variant="outline" size="sm" onClick={() => router.push(`/tracker/${idea.id}?edit=1`)}>
              <Pencil className="h-3.5 w-3.5 mr-1.5" /> Edit
            </Button>
            {canDelete && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                    <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this Big Idea?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will soft-delete the Big Idea. Content assets and tasks will remain in storage.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteIdea} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        )}
      </div>

      {/* Overview grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card border border-border rounded-xl shadow-sm p-5 space-y-4">
          <div>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Core Thesis</p>
            <p className="text-sm mt-1.5 text-foreground leading-relaxed">{idea.core_thesis}</p>
          </div>
          {idea.target_audience && (
            <div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Target Audience</p>
              <p className="text-sm mt-1 text-foreground">{idea.target_audience}</p>
            </div>
          )}
          {idea.seo_keywords && (
            <div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">SEO Keywords</p>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {idea.seo_keywords.split(",").map((kw) => (
                  <span key={kw} className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{kw.trim()}</span>
                ))}
              </div>
            </div>
          )}
          {idea.notes && (
            <div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Notes</p>
              <p className="text-sm mt-1 text-foreground leading-relaxed">{idea.notes}</p>
            </div>
          )}
        </div>

        <div className="bg-card border border-border rounded-xl shadow-sm p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Strategist</p>
              {strategist
                ? <div className="flex items-center gap-1.5 mt-1.5">
                    <span className="inline-flex h-6 w-6 rounded-full bg-primary/10 text-primary items-center justify-center text-xs font-semibold">
                      {getInitials(strategist.display_name)}
                    </span>
                    <span className="text-sm">{strategist.display_name}</span>
                  </div>
                : <p className="text-sm mt-1 text-muted-foreground">—</p>
              }
            </div>
            {idea.campaign && (
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Campaign</p>
                <p className="text-sm mt-1 text-foreground">{idea.campaign}</p>
              </div>
            )}
            {idea.publish_goal_date && (
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Goal Date</p>
                <p className="text-sm mt-1 text-foreground">{idea.publish_goal_date}</p>
              </div>
            )}
            <div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Assets</p>
              <p className="text-2xl font-bold text-foreground mt-1">{assets.length}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Open Tasks</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {tasks.filter((t) => assets.some((a) => a.id === t.asset_id) && t.status !== "done").length}
              </p>
            </div>
          </div>
          {idea.source_material_link && (
            <div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Source Material</p>
              <a href={idea.source_material_link} target="_blank" rel="noopener noreferrer"
                className="text-sm mt-1 text-primary hover:underline break-all block">
                {idea.source_material_link}
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Content Assets */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">
            Content Assets <span className="text-muted-foreground font-normal">({assets.length})</span>
          </h2>
          {canManage && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setGenerateOpen(true)}>
                <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                Generate Repurposed Assets
              </Button>
              <Button size="sm" onClick={() => setAssetDialog({ open: true })}>
                <Plus className="h-3.5 w-3.5 mr-1.5" />
                Add Content Asset
              </Button>
            </div>
          )}
        </div>

        {assets.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground text-sm">
            No content assets yet. Add one or generate repurposed assets from this Big Idea.
          </div>
        ) : (
          <div className="space-y-3">
            {assets.map((asset) => {
              const assetTasks = tasks.filter((t) => t.asset_id === asset.id)
              return (
                <AssetCard
                  key={asset.id}
                  asset={asset}
                  tasks={assetTasks}
                  users={users}
                  onEditAsset={(a) => setAssetDialog({ open: true, asset: a })}
                  onDeleteAsset={handleDeleteAsset}
                  onAddTask={(assetId) => setTaskDialog({ open: true, assetId })}
                  onEditTask={(t) => setTaskDialog({ open: true, assetId: t.asset_id, task: t })}
                  onDeleteTask={handleDeleteTask}
                  canManage={canManage}
                />
              )
            })}
          </div>
        )}
      </div>

      {/* Dialogs */}
      <AssetDialog
        open={assetDialog.open}
        onClose={() => setAssetDialog({ open: false })}
        bigIdeaId={idea.id}
        asset={assetDialog.asset}
        onSaved={() => { load(); onRefresh() }}
      />
      <TaskDialog
        open={taskDialog.open}
        onClose={() => setTaskDialog({ open: false, assetId: "" })}
        assetId={taskDialog.assetId}
        task={taskDialog.task}
        onSaved={load}
      />
      <GenerateModal
        open={generateOpen}
        onClose={() => setGenerateOpen(false)}
        bigIdeaId={idea.id}
        bigIdeaTitle={idea.title}
        onSaved={() => { load(); onRefresh() }}
      />
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function BigIdeaPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const id = params.id as string
  const isEditing = searchParams.get("edit") === "1"

  const [idea, setIdea] = useState<BigIdea | null>(null)

  const load = useCallback(() => {
    setIdea(storage.getBigIdea(id))
  }, [id])

  useEffect(() => { load() }, [load])

  if (!idea) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
          Big Idea not found.
        </div>
      </AppShell>
    )
  }

  if (isEditing) {
    return (
      <AppShell>
        <div className="px-4 md:px-8 py-6">
          <div className="flex items-center gap-3 mb-6">
            <Button variant="ghost" size="sm" onClick={() => window.history.back()}>
              <ArrowLeft className="h-4 w-4 mr-1" /> Back
            </Button>
            <h1 className="text-xl font-semibold text-foreground">Edit Big Idea</h1>
          </div>
          <BigIdeaForm idea={idea} />
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell>
      <IdeaDetail idea={idea} onRefresh={load} />
    </AppShell>
  )
}
