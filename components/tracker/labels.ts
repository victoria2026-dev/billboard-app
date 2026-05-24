import type { BigIdeaStatus, AssetStatus, TaskStatus, TaskStage, ContentType, Channel, Priority } from "@/types"

// ── Priority ──────────────────────────────────────────────────────────────────
export const PRIORITY_LABELS: Record<Priority, string> = {
  low: "Low", medium: "Medium", high: "High", urgent: "Urgent",
}
export const PRIORITY_COLORS: Record<Priority, string> = {
  low:    "bg-slate-100   text-slate-600   dark:bg-slate-800   dark:text-slate-400",
  medium: "bg-blue-100    text-blue-700    dark:bg-blue-900/40 dark:text-blue-300",
  high:   "bg-amber-100   text-amber-700   dark:bg-amber-900/40 dark:text-amber-300",
  urgent: "bg-red-100     text-red-700     dark:bg-red-900/40  dark:text-red-300",
}

// ── Big Idea Status ───────────────────────────────────────────────────────────
export const IDEA_STATUS_LABELS: Record<BigIdeaStatus, string> = {
  draft: "Draft", active: "Active", paused: "Paused", completed: "Completed", archived: "Archived",
}
export const IDEA_STATUS_COLORS: Record<BigIdeaStatus, string> = {
  draft:     "bg-slate-100  text-slate-600  dark:bg-slate-800  dark:text-slate-400",
  active:    "bg-green-100  text-green-700  dark:bg-green-900/40 dark:text-green-300",
  paused:    "bg-amber-100  text-amber-700  dark:bg-amber-900/40 dark:text-amber-300",
  completed: "bg-blue-100   text-blue-700   dark:bg-blue-900/40 dark:text-blue-300",
  archived:  "bg-muted      text-muted-foreground",
}

// ── Asset Status ──────────────────────────────────────────────────────────────
export const ASSET_STATUS_LABELS: Record<AssetStatus, string> = {
  backlog:      "Backlog",
  research:     "Research",
  scripting:    "Scripting",
  in_production:"In Production",
  editing:      "Editing",
  review:       "Review",
  scheduled:    "Scheduled",
  published:    "Published",
  archived:     "Archived",
}
export const ASSET_STATUS_COLORS: Record<AssetStatus, string> = {
  backlog:      "bg-slate-100  text-slate-600  dark:bg-slate-800  dark:text-slate-400",
  research:     "bg-blue-100   text-blue-700   dark:bg-blue-900/40 dark:text-blue-300",
  scripting:    "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300",
  in_production:"bg-amber-100  text-amber-700  dark:bg-amber-900/40 dark:text-amber-300",
  editing:      "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
  review:       "bg-teal-100   text-teal-700   dark:bg-teal-900/40  dark:text-teal-300",
  scheduled:    "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
  published:    "bg-green-100  text-green-700  dark:bg-green-900/40 dark:text-green-300",
  archived:     "bg-muted      text-muted-foreground",
}

// ── Task Status ───────────────────────────────────────────────────────────────
export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  not_started: "Not Started",
  in_progress: "In Progress",
  blocked:     "Blocked",
  done:        "Done",
}
export const TASK_STATUS_COLORS: Record<TaskStatus, string> = {
  not_started: "bg-slate-100  text-slate-600  dark:bg-slate-800  dark:text-slate-400",
  in_progress: "bg-blue-100   text-blue-700   dark:bg-blue-900/40 dark:text-blue-300",
  blocked:     "bg-red-100    text-red-700    dark:bg-red-900/40  dark:text-red-300",
  done:        "bg-green-100  text-green-700  dark:bg-green-900/40 dark:text-green-300",
}

// ── Task Stage ────────────────────────────────────────────────────────────────
export const TASK_STAGE_LABELS: Record<TaskStage, string> = {
  research:          "Research",
  topic_approval:    "Topic Approval",
  seo_planning:      "SEO Planning",
  hook_writing:      "Hook Writing",
  scripting:         "Scripting",
  ai_draft_refinement: "AI Draft Refinement",
  copy_review:       "Copy Review",
  filming:           "Filming",
  editing:           "Editing",
  motion_graphics:   "Motion Graphics",
  thumbnail_design:  "Thumbnail Design",
  caption_creation:  "Caption Creation",
  scheduling:        "Scheduling",
  qa_review:         "QA Review",
  publishing:        "Publishing",
}

// ── Content Type ──────────────────────────────────────────────────────────────
export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  short_form_video:   "Short Form Video",
  long_form_video:    "Long Form Video",
  linkedin_post:      "LinkedIn Post",
  website_blog_post:  "Website Blog Post",
}

// ── Channel ───────────────────────────────────────────────────────────────────
export const CHANNEL_LABELS: Record<Channel, string> = {
  youtube:       "YouTube",
  youtube_shorts:"YouTube Shorts",
  tiktok:        "TikTok",
  instagram:     "Instagram",
  linkedin:      "LinkedIn",
  twitter:       "Twitter / X",
  website_blog:  "Website Blog",
}
