import { cn } from "@/lib/utils"
import type { ContentRecord } from "@/types"

type Stage = ContentRecord["stage"]

const STAGE_STYLES: Record<Stage, string> = {
  research:  "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  scripting: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  voiceover: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  editing:   "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
  published: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
}

const STAGE_LABELS: Record<Stage, string> = {
  research:  "Research",
  scripting: "Scripting",
  voiceover: "Voiceover",
  editing:   "Editing",
  published: "Published",
}

interface StageBadgeProps {
  stage: Stage
  className?: string
}

export function StageBadge({ stage, className }: StageBadgeProps) {
  return (
    <span
      data-testid="badge-stage"
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
        STAGE_STYLES[stage],
        className
      )}
    >
      {STAGE_LABELS[stage]}
    </span>
  )
}
