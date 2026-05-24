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
import { useMockUser } from "@/context/mock-user-context"
import { MOCK_USERS } from "@/lib/mock-users"
import storage from "@/lib/storage"
import { generateId } from "@/lib/utils"
import { toast } from "sonner"
import type { BigIdea } from "@/types"
import { CONTENT_PILLARS } from "@/types"
import { IDEA_STATUS_LABELS, PRIORITY_LABELS } from "./labels"

const STATUSES   = ["draft", "active", "paused", "completed", "archived"] as const
const PRIORITIES = ["low", "medium", "high", "urgent"] as const

const schema = z.object({
  title:               z.string().min(1, "Title is required"),
  core_thesis:         z.string().min(1, "Core thesis is required"),
  content_pillar:      z.string().min(1, "Content pillar is required"),
  campaign:            z.string().optional(),
  status:              z.enum(STATUSES),
  priority:            z.enum(PRIORITIES),
  source_material_link:z.string().optional(),
  target_audience:     z.string().optional(),
  seo_keywords:        z.string().optional(),
  strategist_owner:    z.string().min(1, "Strategist is required"),
  publish_goal_date:   z.string().optional(),
  notes:               z.string().optional(),
})
type FormValues = z.infer<typeof schema>

interface BigIdeaFormProps {
  idea?: BigIdea
}

export function BigIdeaForm({ idea }: BigIdeaFormProps) {
  const { mockUser } = useMockUser()
  const router = useRouter()
  const isEdit = !!idea

  const strategists = MOCK_USERS.filter((u) => u.role === "lead" || u.role === "admin")

  const { register, handleSubmit, control, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: idea
      ? {
          title:               idea.title,
          core_thesis:         idea.core_thesis,
          content_pillar:      idea.content_pillar,
          campaign:            idea.campaign ?? "",
          status:              idea.status,
          priority:            idea.priority,
          source_material_link:idea.source_material_link ?? "",
          target_audience:     idea.target_audience ?? "",
          seo_keywords:        idea.seo_keywords ?? "",
          strategist_owner:    idea.strategist_owner,
          publish_goal_date:   idea.publish_goal_date ?? "",
          notes:               idea.notes ?? "",
        }
      : {
          title:               "",
          core_thesis:         "",
          content_pillar:      "Education & Trust",
          campaign:            "",
          status:              "draft",
          priority:            "medium",
          source_material_link:"",
          target_audience:     "",
          seo_keywords:        "",
          strategist_owner:    strategists[0]?.id ?? mockUser.id,
          publish_goal_date:   "",
          notes:               "",
        },
  })

  function onSubmit(values: FormValues) {
    const now = new Date().toISOString()

    if (isEdit && idea) {
      const updated: BigIdea = {
        ...idea,
        title:               values.title,
        core_thesis:         values.core_thesis,
        content_pillar:      values.content_pillar,
        campaign:            values.campaign || null,
        status:              values.status,
        priority:            values.priority,
        source_material_link:values.source_material_link || null,
        target_audience:     values.target_audience || null,
        seo_keywords:        values.seo_keywords || null,
        strategist_owner:    values.strategist_owner,
        publish_goal_date:   values.publish_goal_date || null,
        notes:               values.notes || null,
        updated_at:          now,
      }
      storage.saveBigIdea(updated)
      toast.success("Big Idea updated")
      router.push(`/tracker/${idea.id}`)
    } else {
      const newIdea: BigIdea = {
        id:                  generateId("idea"),
        title:               values.title,
        core_thesis:         values.core_thesis,
        content_pillar:      values.content_pillar,
        campaign:            values.campaign || null,
        status:              values.status,
        priority:            values.priority,
        source_material_link:values.source_material_link || null,
        target_audience:     values.target_audience || null,
        seo_keywords:        values.seo_keywords || null,
        created_by:          mockUser.id,
        strategist_owner:    values.strategist_owner,
        publish_goal_date:   values.publish_goal_date || null,
        notes:               values.notes || null,
        created_at:          now,
        updated_at:          now,
        deleted:             false,
      }
      storage.saveBigIdea(newIdea)
      toast.success("Big Idea created")
      router.push(`/tracker/${newIdea.id}`)
    }
  }

  const hasErrors = Object.keys(errors).length > 0

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
      {hasErrors && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Please fill in all required fields before saving.
        </div>
      )}

      {/* Title */}
      <div className="space-y-1.5">
        <Label htmlFor="title">Title</Label>
        <Input id="title" {...register("title")} placeholder="e.g. Why Packaging Impacts Perceived Value" />
        {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
      </div>

      {/* Core Thesis */}
      <div className="space-y-1.5">
        <Label htmlFor="core_thesis">Core Thesis</Label>
        <Textarea id="core_thesis" {...register("core_thesis")} rows={3}
          placeholder="The central argument or insight this Big Idea is built around..." />
        {errors.core_thesis && <p className="text-xs text-destructive">{errors.core_thesis.message}</p>}
      </div>

      {/* Pillar + Campaign */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Content Pillar</Label>
          <Controller control={control} name="content_pillar" render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {CONTENT_PILLARS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
              </SelectContent>
            </Select>
          )} />
          {errors.content_pillar && <p className="text-xs text-destructive">{errors.content_pillar.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="campaign">Campaign <span className="text-muted-foreground">(optional)</span></Label>
          <Input id="campaign" {...register("campaign")} placeholder="e.g. Q2 Brand Authority" />
        </div>
      </div>

      {/* Status + Priority */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Controller control={control} name="status" render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => <SelectItem key={s} value={s}>{IDEA_STATUS_LABELS[s]}</SelectItem>)}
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

      {/* Strategist + Publish Goal */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Strategist Owner</Label>
          <Controller control={control} name="strategist_owner" render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger><SelectValue placeholder="Select strategist" /></SelectTrigger>
              <SelectContent>
                {MOCK_USERS.filter((u) => u.role !== "creator" && u.role !== "leadership").map((u) => (
                  <SelectItem key={u.id} value={u.id}>{u.display_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )} />
          {errors.strategist_owner && <p className="text-xs text-destructive">{errors.strategist_owner.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="publish_goal_date">Publish Goal Date <span className="text-muted-foreground">(optional)</span></Label>
          <Input id="publish_goal_date" type="date" {...register("publish_goal_date")} />
        </div>
      </div>

      {/* Target Audience */}
      <div className="space-y-1.5">
        <Label htmlFor="target_audience">Target Audience <span className="text-muted-foreground">(optional)</span></Label>
        <Input id="target_audience" {...register("target_audience")} placeholder="e.g. DTC brand founders launching first physical product" />
      </div>

      {/* SEO Keywords */}
      <div className="space-y-1.5">
        <Label htmlFor="seo_keywords">SEO Keywords <span className="text-muted-foreground">(optional)</span></Label>
        <Input id="seo_keywords" {...register("seo_keywords")} placeholder="e.g. packaging design, perceived value, unboxing experience" />
      </div>

      {/* Source Material */}
      <div className="space-y-1.5">
        <Label htmlFor="source_material_link">Source Material Link <span className="text-muted-foreground">(optional)</span></Label>
        <Input id="source_material_link" {...register("source_material_link")} placeholder="https://..." />
      </div>

      {/* Notes */}
      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes <span className="text-muted-foreground">(optional)</span></Label>
        <Textarea id="notes" {...register("notes")} rows={3} placeholder="Strategic context, dependencies, brief notes..." />
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button type="submit">{isEdit ? "Save Changes" : "Create Big Idea"}</Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  )
}
