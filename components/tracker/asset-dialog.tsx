"use client"

import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useMockUser } from "@/context/mock-user-context"
import { MOCK_USERS } from "@/lib/mock-users"
import storage from "@/lib/storage"
import { generateId } from "@/lib/utils"
import { toast } from "sonner"
import type { ContentAsset } from "@/types"
import { CONTENT_TYPE_LABELS, CHANNEL_LABELS, ASSET_STATUS_LABELS, PRIORITY_LABELS } from "./labels"

const CONTENT_TYPES = ["short_form_video", "long_form_video", "linkedin_post", "website_blog_post"] as const
const CHANNELS     = ["youtube", "youtube_shorts", "tiktok", "instagram", "linkedin", "twitter", "website_blog"] as const
const STATUSES     = ["backlog", "research", "scripting", "in_production", "editing", "review", "scheduled", "published", "archived"] as const
const PRIORITIES   = ["low", "medium", "high", "urgent"] as const

const schema = z.object({
  content_title: z.string().min(1, "Title is required"),
  content_type:  z.enum(CONTENT_TYPES),
  channel:       z.enum(CHANNELS),
  derived_from:  z.string().optional(),
  status:        z.enum(STATUSES),
  priority:      z.enum(PRIORITIES),
  current_stage: z.string().optional(),
  current_owner: z.string().optional(),
  due_date:      z.string().optional(),
  publish_date:  z.string().optional(),
  cta:           z.string().optional(),
  notes:         z.string().optional(),
})
type FormValues = z.infer<typeof schema>

interface AssetDialogProps {
  open: boolean
  onClose: () => void
  bigIdeaId: string
  asset?: ContentAsset
  onSaved: () => void
}

export function AssetDialog({ open, onClose, bigIdeaId, asset, onSaved }: AssetDialogProps) {
  const { mockUser } = useMockUser()
  const isEdit = !!asset

  const allUsers = MOCK_USERS.filter((u) => u.role === "creator" || u.role === "lead" || u.role === "admin")

  const { register, handleSubmit, control, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: asset
      ? {
          content_title: asset.content_title,
          content_type:  asset.content_type,
          channel:       asset.channel,
          derived_from:  asset.derived_from ?? "",
          status:        asset.status,
          priority:      asset.priority,
          current_stage: asset.current_stage ?? "",
          current_owner: asset.current_owner ?? "",
          due_date:      asset.due_date ?? "",
          publish_date:  asset.publish_date ?? "",
          cta:           asset.cta ?? "",
          notes:         asset.notes ?? "",
        }
      : {
          content_title: "",
          content_type:  "short_form_video",
          channel:       "tiktok",
          derived_from:  "",
          status:        "backlog",
          priority:      "medium",
          current_stage: "",
          current_owner: "",
          due_date:      "",
          publish_date:  "",
          cta:           "",
          notes:         "",
        },
  })

  function onSubmit(values: FormValues) {
    const now = new Date().toISOString()
    if (isEdit && asset) {
      const updated: ContentAsset = {
        ...asset,
        content_title: values.content_title,
        content_type:  values.content_type,
        channel:       values.channel,
        derived_from:  values.derived_from || null,
        status:        values.status,
        priority:      values.priority,
        current_stage: values.current_stage || null,
        current_owner: values.current_owner || null,
        due_date:      values.due_date || null,
        publish_date:  values.publish_date || null,
        cta:           values.cta || null,
        notes:         values.notes || null,
        updated_at:    now,
      }
      storage.saveContentAsset(updated)
      toast.success("Asset updated")
    } else {
      const newAsset: ContentAsset = {
        id:            generateId("asset"),
        big_idea_id:   bigIdeaId,
        content_title: values.content_title,
        content_type:  values.content_type,
        channel:       values.channel,
        derived_from:  values.derived_from || null,
        status:        values.status,
        priority:      values.priority,
        current_stage: values.current_stage || null,
        current_owner: values.current_owner || null,
        due_date:      values.due_date || null,
        publish_date:  values.publish_date || null,
        cta:           values.cta || null,
        published_url: null,
        notes:         values.notes || null,
        created_by:    mockUser.id,
        created_at:    now,
        updated_at:    now,
        deleted:       false,
      }
      storage.saveContentAsset(newAsset)
      toast.success("Asset created")
    }
    onSaved()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Content Asset" : "Add Content Asset"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
          {/* Title */}
          <div className="space-y-1.5">
            <Label>Content Title</Label>
            <Input {...register("content_title")} placeholder="e.g. Packaging Value — TikTok Hook" />
            {errors.content_title && <p className="text-xs text-destructive">{errors.content_title.message}</p>}
          </div>

          {/* Type + Channel */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Content Type</Label>
              <Controller control={control} name="content_type" render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CONTENT_TYPES.map((t) => <SelectItem key={t} value={t}>{CONTENT_TYPE_LABELS[t]}</SelectItem>)}
                  </SelectContent>
                </Select>
              )} />
            </div>
            <div className="space-y-1.5">
              <Label>Channel</Label>
              <Controller control={control} name="channel" render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CHANNELS.map((c) => <SelectItem key={c} value={c}>{CHANNEL_LABELS[c]}</SelectItem>)}
                  </SelectContent>
                </Select>
              )} />
            </div>
          </div>

          {/* Status + Priority */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Controller control={control} name="status" render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => <SelectItem key={s} value={s}>{ASSET_STATUS_LABELS[s]}</SelectItem>)}
                  </SelectContent>
                </Select>
              )} />
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Controller control={control} name="priority" render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map((p) => <SelectItem key={p} value={p}>{PRIORITY_LABELS[p]}</SelectItem>)}
                  </SelectContent>
                </Select>
              )} />
            </div>
          </div>

          {/* Current Owner */}
          <div className="space-y-1.5">
            <Label>Current Owner <span className="text-muted-foreground">(optional)</span></Label>
            <Controller control={control} name="current_owner" render={({ field }) => (
              <Select value={field.value ?? ""} onValueChange={field.onChange}>
                <SelectTrigger><SelectValue placeholder="— unassigned —" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">— unassigned —</SelectItem>
                  {allUsers.map((u) => <SelectItem key={u.id} value={u.id}>{u.display_name}</SelectItem>)}
                </SelectContent>
              </Select>
            )} />
          </div>

          {/* Due Date + Publish Date */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Due Date <span className="text-muted-foreground">(optional)</span></Label>
              <Input type="date" {...register("due_date")} />
            </div>
            <div className="space-y-1.5">
              <Label>Publish Date <span className="text-muted-foreground">(optional)</span></Label>
              <Input type="date" {...register("publish_date")} />
            </div>
          </div>

          {/* Derived From */}
          <div className="space-y-1.5">
            <Label>Derived From <span className="text-muted-foreground">(optional)</span></Label>
            <Input {...register("derived_from")} placeholder="e.g. Repurposed from Long Form Video" />
          </div>

          {/* CTA */}
          <div className="space-y-1.5">
            <Label>CTA <span className="text-muted-foreground">(optional)</span></Label>
            <Input {...register("cta")} placeholder="e.g. Link in bio for full video" />
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <Label>Notes <span className="text-muted-foreground">(optional)</span></Label>
            <Textarea {...register("notes")} rows={2} placeholder="Any additional context..." />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">{isEdit ? "Save Changes" : "Add Asset"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
