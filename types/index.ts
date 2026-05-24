export type Role = "creator" | "lead" | "leadership" | "admin"

export interface User {
  id: string
  display_name: string
  lark_id: string
  role: Role
  timezone: string
  created_at: string
}

export type Stage = "research" | "scripting" | "voiceover" | "editing" | "published"

export interface ContentRecord {
  id: string
  title: string
  content_type: "short_video" | "long_video" | "photo_set" | "written_post" | "other"
  /** Primary/default assignee — used as fallback when no stage-specific assignee is set */
  assignee_id: string
  /** Per-stage assignee overrides. Omit a stage to fall back to assignee_id. */
  stage_assignees?: Partial<Record<Stage, string>>
  stage: Stage
  stage_completed_at: string | null
  platforms: Array<"youtube" | "tiktok" | "instagram" | "lark" | "internal" | "other">
  order_reference: string | null
  notes: string | null
  planned_publish_date: string | null
  created_by: string
  created_at: string
  updated_at: string
  deleted: boolean
}

export interface Asset {
  id: string
  content_record_id: string
  asset_type: "research" | "script" | "voiceover" | "edited_video" | "product_photo" | "product_video" | "other"
  url: string
  label: string | null
  uploaded_by: string
  created_at: string
}
