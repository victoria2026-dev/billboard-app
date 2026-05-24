export type Role = "creator" | "lead" | "leadership" | "admin"

export interface User {
  id: string
  display_name: string
  lark_id: string
  role: Role
  timezone: string
  created_at: string
}

// ─────────────────────────────────────────────────────────────────────────────
// Big Idea  (parent)
// ─────────────────────────────────────────────────────────────────────────────
export type BigIdeaStatus = "draft" | "active" | "paused" | "completed" | "archived"
export type Priority = "low" | "medium" | "high" | "urgent"

export const CONTENT_PILLARS = [
  "Education & Trust",
  "Sustainability",
  "Behind the Scenes",
  "Product Showcase",
  "Industry Trends",
  "Client Stories",
  "DTC & E-commerce",
  "Other",
] as const

export interface BigIdea {
  id: string
  title: string
  core_thesis: string
  content_pillar: string
  campaign: string | null
  status: BigIdeaStatus
  priority: Priority
  source_material_link: string | null
  target_audience: string | null
  seo_keywords: string | null
  created_by: string
  strategist_owner: string
  publish_goal_date: string | null
  notes: string | null
  created_at: string
  updated_at: string
  deleted: boolean
}

// ─────────────────────────────────────────────────────────────────────────────
// Content Asset  (child of BigIdea)
// ─────────────────────────────────────────────────────────────────────────────
export type ContentType =
  | "short_form_video"
  | "long_form_video"
  | "linkedin_post"
  | "website_blog_post"

export type Channel =
  | "youtube"
  | "youtube_shorts"
  | "tiktok"
  | "instagram"
  | "linkedin"
  | "twitter"
  | "website_blog"

export type AssetStatus =
  | "backlog"
  | "research"
  | "scripting"
  | "in_production"
  | "editing"
  | "review"
  | "scheduled"
  | "published"
  | "archived"

export interface ContentAsset {
  id: string
  big_idea_id: string
  content_title: string
  content_type: ContentType
  channel: Channel
  derived_from: string | null
  status: AssetStatus
  priority: Priority
  current_stage: string | null
  current_owner: string | null
  due_date: string | null
  publish_date: string | null
  cta: string | null
  published_url: string | null
  notes: string | null
  created_by: string
  created_at: string
  updated_at: string
  deleted: boolean
}

// ─────────────────────────────────────────────────────────────────────────────
// Content Task  (child of ContentAsset)
// ─────────────────────────────────────────────────────────────────────────────
export type TaskStage =
  | "research"
  | "topic_approval"
  | "seo_planning"
  | "hook_writing"
  | "scripting"
  | "ai_draft_refinement"
  | "copy_review"
  | "filming"
  | "editing"
  | "motion_graphics"
  | "thumbnail_design"
  | "caption_creation"
  | "scheduling"
  | "qa_review"
  | "publishing"

export type TaskStatus = "not_started" | "in_progress" | "blocked" | "done"

export interface ContentTask {
  id: string
  asset_id: string
  stage: TaskStage
  task_title: string
  assignee_id: string | null
  status: TaskStatus
  due_date: string | null
  notes: string | null
  created_at: string
  updated_at: string
}
