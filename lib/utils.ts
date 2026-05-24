import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { formatDistanceToNow, format } from "date-fns"
import { toZonedTime } from "date-fns-tz"
import type { ContentRecord, Stage } from "@/types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function relativeTime(isoString: string): string {
  try {
    return formatDistanceToNow(new Date(isoString), { addSuffix: true })
  } catch {
    return isoString
  }
}

export function formatInTz(isoString: string, timezone: string, fmt: string = "MMM d, yyyy"): string {
  try {
    const zoned = toZonedTime(new Date(isoString), timezone)
    return format(zoned, fmt)
  } catch {
    return isoString
  }
}

export function generateId(prefix: string = "id"): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

/** Returns the assignee ID for a specific stage, falling back to the record's primary assignee_id. */
export function getStageAssignee(record: ContentRecord, stage: Stage): string {
  return record.stage_assignees?.[stage] ?? record.assignee_id
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}
