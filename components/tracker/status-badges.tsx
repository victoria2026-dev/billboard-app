import { cn } from "@/lib/utils"
import type { BigIdeaStatus, AssetStatus, TaskStatus, Priority } from "@/types"
import {
  IDEA_STATUS_LABELS, IDEA_STATUS_COLORS,
  ASSET_STATUS_LABELS, ASSET_STATUS_COLORS,
  TASK_STATUS_LABELS, TASK_STATUS_COLORS,
  PRIORITY_LABELS, PRIORITY_COLORS,
} from "./labels"

function Badge({ label, className }: { label: string; className: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium", className)}>
      {label}
    </span>
  )
}

export function IdeaStatusBadge({ status }: { status: BigIdeaStatus }) {
  return <Badge label={IDEA_STATUS_LABELS[status]} className={IDEA_STATUS_COLORS[status]} />
}

export function AssetStatusBadge({ status }: { status: AssetStatus }) {
  return <Badge label={ASSET_STATUS_LABELS[status]} className={ASSET_STATUS_COLORS[status]} />
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return <Badge label={TASK_STATUS_LABELS[status]} className={TASK_STATUS_COLORS[status]} />
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return <Badge label={PRIORITY_LABELS[priority]} className={PRIORITY_COLORS[priority]} />
}
