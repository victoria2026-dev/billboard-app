"use client"

import { useEffect, useState, useCallback } from "react"
import { useParams, useSearchParams, useRouter } from "next/navigation"
import { ArrowLeft, Pencil, Trash2 } from "lucide-react"
import { AppShell } from "@/components/app-shell"
import { ContentForm } from "@/components/content/content-form"
import { AssetPanel } from "@/components/content/asset-panel"
import { StageBadge } from "@/components/content/stage-badge"
import { Button } from "@/components/ui/button"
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
import { relativeTime, getInitials } from "@/lib/utils"
import { toast } from "sonner"
import type { ContentRecord, Asset, User } from "@/types"

const TYPE_LABELS: Record<string, string> = {
  short_video: "Short Video", long_video: "Long Video",
  photo_set: "Photo Set", written_post: "Written Post", other: "Other",
}
const PLATFORM_LABELS: Record<string, string> = {
  youtube: "YouTube", tiktok: "TikTok", instagram: "Instagram",
  lark: "Lark", internal: "Internal", other: "Other",
}

export default function RecordDetailPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const { mockUser } = useMockUser()
  const id = params.id as string
  const isEditing = searchParams.get("edit") === "1"

  const [record, setRecord] = useState<ContentRecord | null>(null)
  const [assets, setAssets] = useState<Asset[]>([])
  const [assignee, setAssignee] = useState<User | null>(null)

  const load = useCallback(() => {
    const r = storage.getRecord(id)
    setRecord(r)
    if (r) {
      setAssets(storage.getAssets(id))
      setAssignee(storage.getUser(r.assignee_id))
    }
  }, [id])

  useEffect(() => { load() }, [load])

  const canEdit = record && mockUser.role !== "leadership" &&
    (mockUser.role !== "creator" || record.assignee_id === mockUser.id)

  function handleDelete() {
    storage.deleteRecord(id)
    toast.success("Record deleted")
    router.push("/tracker")
  }

  if (!record) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
          Record not found.
        </div>
      </AppShell>
    )
  }

  if (isEditing && canEdit) {
    return (
      <AppShell>
        <div className="px-4 md:px-8 py-6">
          <div className="flex items-center gap-3 mb-6">
            <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-1" /> Back
            </Button>
            <h1 className="text-xl font-semibold text-foreground">Edit Record</h1>
          </div>
          <ContentForm record={record} />
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell>
      <div className="px-4 md:px-8 py-6 max-w-5xl space-y-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <Button variant="ghost" size="sm" onClick={() => router.push("/tracker")}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-xl font-semibold text-foreground">{record.title}</h1>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <StageBadge stage={record.stage} />
                <span className="text-xs text-muted-foreground">{TYPE_LABELS[record.content_type]}</span>
                <span className="text-xs text-muted-foreground">·</span>
                <span className="text-xs text-muted-foreground">Updated {relativeTime(record.updated_at)}</span>
              </div>
            </div>
          </div>
          {canEdit && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => router.push(`/tracker/${id}?edit=1`)}>
                <Pencil className="h-3.5 w-3.5 mr-1.5" /> Edit
              </Button>
              {(mockUser.role === "lead" || mockUser.role === "admin") && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                      <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete this record?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will soft-delete the record. It cannot be recovered from the UI.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Detail */}
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-card border border-border rounded-xl shadow-sm p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Assignee</p>
                  {assignee ? (
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="inline-flex h-7 w-7 rounded-full bg-primary/10 text-primary items-center justify-center text-xs font-semibold">
                        {getInitials(assignee.display_name)}
                      </span>
                      <span className="text-sm font-medium">{assignee.display_name}</span>
                    </div>
                  ) : <p className="text-sm mt-1">—</p>}
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Platforms</p>
                  <div className="flex gap-1.5 mt-1.5 flex-wrap">
                    {record.platforms.map((p) => (
                      <span key={p} className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium">
                        {PLATFORM_LABELS[p]}
                      </span>
                    ))}
                  </div>
                </div>
                {record.order_reference && (
                  <div>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Content ID</p>
                    <p className="text-sm mt-1 font-mono">{record.order_reference}</p>
                  </div>
                )}
                {record.stage_completed_at && (
                  <div>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Stage Completed</p>
                    <p className="text-sm mt-1">{relativeTime(record.stage_completed_at)}</p>
                  </div>
                )}
              </div>
              {record.notes && (
                <div>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Notes</p>
                  <p className="text-sm mt-1.5 text-foreground leading-relaxed">{record.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Assets */}
          <div className="bg-card border border-border rounded-xl shadow-sm p-5">
            <AssetPanel contentId={id} assets={assets} onUpdate={load} />
          </div>
        </div>
      </div>
    </AppShell>
  )
}
