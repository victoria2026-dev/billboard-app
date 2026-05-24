"use client"

import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { User } from "@/types"

export interface FilterState {
  assignee: string
  stage: string
  contentType: string
  platform: string
  view: "active" | "published" | "all"
}

interface ContentFiltersProps {
  users: User[]
  filters: FilterState
  onChange: (filters: FilterState) => void
}

const STAGES = ["research", "scripting", "voiceover", "editing", "published"] as const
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

export function ContentFilters({ users, filters, onChange }: ContentFiltersProps) {
  const set = (key: keyof FilterState, value: string) =>
    onChange({ ...filters, [key]: value })

  const hasFilters = filters.assignee || filters.stage || filters.contentType || filters.platform

  return (
    <div className="flex flex-wrap gap-2 items-center">
      {/* View toggle */}
      <div className="flex rounded-lg border border-border overflow-hidden">
        {(["active", "published", "all"] as const).map((v) => (
          <button
            key={v}
            onClick={() => set("view", v)}
            className={`px-3 py-1.5 text-xs font-medium transition-colors ${
              filters.view === v
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            {v === "active" ? "Active" : v === "published" ? "Published" : "All Records"}
          </button>
        ))}
      </div>

      <div className="w-px h-6 bg-border" />

      {/* Assignee filter */}
      <Select value={filters.assignee || "all"} onValueChange={(v) => set("assignee", v === "all" ? "" : v)}>
        <SelectTrigger className="h-8 w-36 text-xs" data-testid="select-filter-assignee">
          <SelectValue placeholder="Assignee" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Assignees</SelectItem>
          {users.map((u) => (
            <SelectItem key={u.id} value={u.id}>{u.display_name}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Stage filter */}
      <Select value={filters.stage || "all"} onValueChange={(v) => set("stage", v === "all" ? "" : v)}>
        <SelectTrigger className="h-8 w-36 text-xs" data-testid="select-filter-stage">
          <SelectValue placeholder="Stage" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Stages</SelectItem>
          {STAGES.map((s) => (
            <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Type filter */}
      <Select value={filters.contentType || "all"} onValueChange={(v) => set("contentType", v === "all" ? "" : v)}>
        <SelectTrigger className="h-8 w-36 text-xs" data-testid="select-filter-type">
          <SelectValue placeholder="Type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Types</SelectItem>
          {CONTENT_TYPES.map((t) => (
            <SelectItem key={t} value={t}>{TYPE_LABELS[t]}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Platform filter */}
      <Select value={filters.platform || "all"} onValueChange={(v) => set("platform", v === "all" ? "" : v)}>
        <SelectTrigger className="h-8 w-36 text-xs" data-testid="select-filter-platform">
          <SelectValue placeholder="Platform" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Platforms</SelectItem>
          {PLATFORMS.map((p) => (
            <SelectItem key={p} value={p}>{PLATFORM_LABELS[p]}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasFilters && (
        <Button
          variant="ghost"
          size="sm"
          className="h-8 text-xs text-muted-foreground"
          onClick={() => onChange({ ...filters, assignee: "", stage: "", contentType: "", platform: "" })}
        >
          <X className="h-3 w-3 mr-1" />
          Clear
        </Button>
      )}
    </div>
  )
}
