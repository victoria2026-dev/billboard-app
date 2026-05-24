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
import type { ContentTask } from "@/types"
import { TASK_STAGE_LABELS, TASK_STATUS_LABELS } from "./labels"

const STAGES = [
  "research", "topic_approval", "seo_planning", "hook_writing", "scripting",
  "ai_draft_refinement", "copy_review", "filming", "editing", "motion_graphics",
  "thumbnail_design", "caption_creation", "scheduling", "qa_review", "publishing",
] as const

const STATUSES = ["not_started", "in_progress", "blocked", "done"] as const

const schema = z.object({
  stage:       z.enum(STAGES),
  task_title:  z.string().min(1, "Task title is required"),
  assignee_id: z.string().optional(),
  status:      z.enum(STATUSES),
  due_date:    z.string().optional(),
  notes:       z.string().optional(),
})
type FormValues = z.infer<typeof schema>

interface TaskDialogProps {
  open: boolean
  onClose: () => void
  assetId: string
  task?: ContentTask
  onSaved: () => void
}

export function TaskDialog({ open, onClose, assetId, task, onSaved }: TaskDialogProps) {
  const { mockUser } = useMockUser()
  const isEdit = !!task

  const allUsers = MOCK_USERS.filter((u) => u.role !== "leadership")

  const { register, handleSubmit, control, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: task
      ? {
          stage:       task.stage,
          task_title:  task.task_title,
          assignee_id: task.assignee_id ?? "",
          status:      task.status,
          due_date:    task.due_date ?? "",
          notes:       task.notes ?? "",
        }
      : {
          stage:       "research",
          task_title:  "",
          assignee_id: "",
          status:      "not_started",
          due_date:    "",
          notes:       "",
        },
  })

  function onSubmit(values: FormValues) {
    const now = new Date().toISOString()
    if (isEdit && task) {
      const updated: ContentTask = {
        ...task,
        stage:       values.stage,
        task_title:  values.task_title,
        assignee_id: values.assignee_id || null,
        status:      values.status,
        due_date:    values.due_date || null,
        notes:       values.notes || null,
        updated_at:  now,
      }
      storage.saveContentTask(updated)
      toast.success("Task updated")
    } else {
      const newTask: ContentTask = {
        id:          generateId("task"),
        asset_id:    assetId,
        stage:       values.stage,
        task_title:  values.task_title,
        assignee_id: values.assignee_id || null,
        status:      values.status,
        due_date:    values.due_date || null,
        notes:       values.notes || null,
        created_at:  now,
        updated_at:  now,
      }
      storage.saveContentTask(newTask)
      toast.success("Task created")
    }
    onSaved()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Task" : "Add Task"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
          {/* Stage */}
          <div className="space-y-1.5">
            <Label>Stage</Label>
            <Controller control={control} name="stage" render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STAGES.map((s) => <SelectItem key={s} value={s}>{TASK_STAGE_LABELS[s]}</SelectItem>)}
                </SelectContent>
              </Select>
            )} />
          </div>

          {/* Task Title */}
          <div className="space-y-1.5">
            <Label>Task Title</Label>
            <Input {...register("task_title")} placeholder="e.g. Write first draft script" />
            {errors.task_title && <p className="text-xs text-destructive">{errors.task_title.message}</p>}
          </div>

          {/* Assignee + Status */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Assignee <span className="text-muted-foreground">(optional)</span></Label>
              <Controller control={control} name="assignee_id" render={({ field }) => (
                <Select value={field.value ?? ""} onValueChange={field.onChange}>
                  <SelectTrigger><SelectValue placeholder="— unassigned —" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">— unassigned —</SelectItem>
                    {allUsers.map((u) => <SelectItem key={u.id} value={u.id}>{u.display_name}</SelectItem>)}
                  </SelectContent>
                </Select>
              )} />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Controller control={control} name="status" render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => <SelectItem key={s} value={s}>{TASK_STATUS_LABELS[s]}</SelectItem>)}
                  </SelectContent>
                </Select>
              )} />
            </div>
          </div>

          {/* Due Date */}
          <div className="space-y-1.5">
            <Label>Due Date <span className="text-muted-foreground">(optional)</span></Label>
            <Input type="date" {...register("due_date")} />
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <Label>Notes <span className="text-muted-foreground">(optional)</span></Label>
            <Textarea {...register("notes")} rows={2} placeholder="Any context..." />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">{isEdit ? "Save Changes" : "Add Task"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
