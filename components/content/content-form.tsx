"use client"

import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { useMockUser } from "@/context/mock-user-context"
import { MOCK_USERS } from "@/lib/mock-users"
import storage from "@/lib/storage"
import { generateId } from "@/lib/utils"
import { toast } from "sonner"
import type { ContentRecord } from "@/types"

const STAGES = ["research", "scripting", "voiceover", "editing", "published"] as const
const STAGE_ORDER = { research: 0, scripting: 1, voiceover: 2, editing: 3, published: 4 }
const CONTENT_TYPES = ["short_video", "long_video", "photo_set", "written_post", "other"] as const
const PLATFORMS = ["youtube", "tiktok", "instagram", "lark", "internal", "other"] as const

const TYPE_LABELS: Record<string, string> = {
  short_video: "Short Video", long_video: "Long Video",
  photo_set: "Photo Set", written_post: "Written Post", other: "Other",
}
const PLATFORM_LABELS: Record<string, string> = {
  youtube: "YouTube", tiktok: "TikTok", instagram: "Instagram",
  lark: "Lark", internal: "Internal", other: "Other",
}

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  content_type: z.enum(CONTENT_TYPES),
  assignee_id: z.string().min(1, "Assignee is required"),
  stage: z.enum(STAGES),
  stage_completed_at: z.string().nullable(),
  planned_publish_date: z.string().nullable(),
  platforms: z.array(z.enum(PLATFORMS)).min(1, "Select at least one platform"),
  order_reference: z.string().nullable(),
  notes: z.string().nullable(),
})

type FormValues = z.infer<typeof schema>

interface ContentFormProps {
  record?: ContentRecord
}

export function ContentForm({ record }: ContentFormProps) {
  const { mockUser } = useMockUser()
  const router = useRouter()
  const isEdit = !!record

  const { register, handleSubmit, control, watch, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: record
      ? {
          title: record.title,
          content_type: record.content_type,
          assignee_id: record.assignee_id,
          stage: record.stage,
          stage_completed_at: record.stage_completed_at,
          planned_publish_date: record.planned_publish_date ?? "",
          platforms: record.platforms,
          order_reference: record.order_reference ?? "",
          notes: record.notes ?? "",
        }
      : {
          title: "",
          content_type: "short_video",
          assignee_id: mockUser.role === "creator" ? mockUser.id : "",
          stage: "research",
          stage_completed_at: null,
          planned_publish_date: "",
          platforms: [],
          order_reference: "",
          notes: "",
        },
  })

  const watchedPlatforms = watch("platforms")

  const assignableUsers = mockUser.role === "creator"
    ? MOCK_USERS.filter((u) => u.id === mockUser.id)
    : MOCK_USERS.filter((u) => u.role === "creator" || u.role === "lead")

  const canEditStageDate = mockUser.role === "lead" || mockUser.role === "admin"

  function onSubmit(values: FormValues) {
    const now = new Date().toISOString()

    if (isEdit && record) {
      const prevStageOrder = STAGE_ORDER[record.stage]
      const newStageOrder = STAGE_ORDER[values.stage]
      const stageChanged = record.stage !== values.stage

      const updated: ContentRecord = {
        ...record,
        ...values,
        order_reference: values.order_reference || null,
        notes: values.notes || null,
        planned_publish_date: values.planned_publish_date || null,
        stage_completed_at: stageChanged
          ? (newStageOrder > prevStageOrder ? now : null)
          : record.stage_completed_at,
        updated_at: now,
      }
      storage.saveRecord(updated)
      toast.success("Record updated")
      router.push(`/tracker/${record.id}`)
    } else {
      const newRecord: ContentRecord = {
        id: generateId("rec"),
        ...values,
        order_reference: values.order_reference || null,
        notes: values.notes || null,
        planned_publish_date: values.planned_publish_date || null,
        stage_completed_at: values.stage === "published" ? now : null,
        created_by: mockUser.id,
        created_at: now,
        updated_at: now,
        deleted: false,
      }
      storage.saveRecord(newRecord)
      toast.success("Record created")
      router.push(`/tracker/${newRecord.id}`)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
      {/* Title */}
      <div className="space-y-1.5">
        <Label htmlFor="title">Title</Label>
        <Input id="title" {...register("title")} placeholder="Content title" data-testid="input-title" />
        {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
      </div>

      {/* Content Type + Assignee */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Content Type</Label>
          <Controller
            control={control}
            name="content_type"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger data-testid="select-content-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONTENT_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>{TYPE_LABELS[t]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Assignee</Label>
          <Controller
            control={control}
            name="assignee_id"
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={field.onChange}
                disabled={mockUser.role === "creator"}
              >
                <SelectTrigger data-testid="select-assignee">
                  <SelectValue placeholder="Select assignee" />
                </SelectTrigger>
                <SelectContent>
                  {assignableUsers.map((u) => (
                    <SelectItem key={u.id} value={u.id}>{u.display_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.assignee_id && <p className="text-xs text-destructive">{errors.assignee_id.message}</p>}
        </div>
      </div>

      {/* Stage */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Stage</Label>
          <Controller
            control={control}
            name="stage"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger data-testid="select-stage">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STAGES.map((s) => (
                    <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>

        {canEditStageDate && (
          <div className="space-y-1.5">
            <Label>Stage Completed At</Label>
            <Input
              type="datetime-local"
              {...register("stage_completed_at")}
              defaultValue={record?.stage_completed_at?.slice(0, 16)}
              data-testid="input-stage-date"
            />
          </div>
        )}
      </div>

      {/* Planned Publish Date */}
      <div className="space-y-1.5">
        <Label htmlFor="planned_publish_date">
          Planned Publish Date <span className="text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id="planned_publish_date"
          type="date"
          {...register("planned_publish_date")}
          data-testid="input-planned-date"
          className="w-48"
        />
        <p className="text-xs text-muted-foreground">Target date for this content to go live. Shown on the Calendar.</p>
      </div>

      {/* Platforms */}
      <div className="space-y-2">
        <Label>Platforms</Label>
        <div className="flex flex-wrap gap-3">
          {PLATFORMS.map((p) => (
            <label key={p} className="flex items-center gap-2 cursor-pointer">
              <Checkbox
                checked={watchedPlatforms.includes(p)}
                onCheckedChange={(checked) => {
                  const current = watchedPlatforms
                  setValue(
                    "platforms",
                    checked ? [...current, p] : current.filter((x) => x !== p),
                    { shouldValidate: true }
                  )
                }}
                data-testid={`checkbox-platform-${p}`}
              />
              <span className="text-sm">{PLATFORM_LABELS[p]}</span>
            </label>
          ))}
        </div>
        {errors.platforms && <p className="text-xs text-destructive">{errors.platforms.message}</p>}
      </div>

      {/* Order Reference */}
      <div className="space-y-1.5">
        <Label htmlFor="order_reference">Order / Product Reference <span className="text-muted-foreground">(optional)</span></Label>
        <Input id="order_reference" {...register("order_reference")} placeholder="e.g. ORD-2024-001" data-testid="input-order-ref" />
      </div>

      {/* Notes */}
      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes <span className="text-muted-foreground">(optional)</span></Label>
        <Textarea id="notes" {...register("notes")} placeholder="Any additional notes..." rows={3} data-testid="input-notes" />
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button type="submit" data-testid="button-submit">
          {isEdit ? "Save Changes" : "Create Record"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
