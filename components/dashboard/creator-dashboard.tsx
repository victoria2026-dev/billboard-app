"use client"

import Link from "next/link"
import { StatCard } from "./stat-card"
import { StageBadge } from "@/components/content/stage-badge"
import { getStageAssignee, relativeTime } from "@/lib/utils"
import type { ContentRecord, Stage, User } from "@/types"

const STAGES: Stage[] = ["research", "scripting", "voiceover", "editing", "published"]

const STAGE_COLORS: Record<Stage, string> = {
  research:  "bg-blue-400",
  scripting: "bg-amber-400",
  voiceover: "bg-purple-400",
  editing:   "bg-teal-400",
  published: "bg-green-400",
}

const TYPE_LABELS: Record<string, string> = {
  short_video: "Short Video", long_video: "Long Video",
  photo_set: "Photo Set", written_post: "Written Post", other: "Other",
}

interface CreatorDashboardProps {
  user: User
  records: ContentRecord[]
  userMap: Record<string, User>
}

export function CreatorDashboard({ user, records, userMap }: CreatorDashboardProps) {
  const active = records.filter((r) => !r.deleted)

  // Records where this creator is the current-stage assignee
  const myActive = active.filter(
    (r) => r.stage !== "published" && getStageAssignee(r, r.stage) === user.id
  )
  // Records published where I was the published-stage assignee OR primary assignee
  const myPublished = active.filter(
    (r) => r.stage === "published" && getStageAssignee(r, "published") === user.id
  )
  // All records I'm involved in across any stage
  const myAllRecords = active.filter((r) =>
    STAGES.some((s) => getStageAssignee(r, s) === user.id)
  )

  // Stage breakdown of my active work
  const stageCounts = STAGES.filter((s) => s !== "published").map((s) => ({
    stage: s,
    count: myActive.filter((r) => r.stage === s).length,
  }))

  const recentActive = myActive
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 8)

  return (
    <div className="px-4 md:px-8 py-6 space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-foreground">My Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Your personal content production overview.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active" value={myActive.length} sub="currently assigned to you" />
        <StatCard label="Published" value={myPublished.length} sub="all time" />
        <StatCard label="Total Involved" value={myAllRecords.length} sub="across all stages" />
        <StatCard
          label="Avg Stage"
          value={myActive.length > 0
            ? (() => {
                const most = stageCounts.sort((a, b) => b.count - a.count)[0]
                return most?.count > 0 ? most.stage.charAt(0).toUpperCase() + most.stage.slice(1) : "—"
              })()
            : "—"}
          sub="most active stage"
        />
      </div>

      {/* Stage breakdown */}
      {myActive.length > 0 && (
        <div className="bg-card border border-border rounded-xl shadow-sm p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">My Work by Stage</h3>
          <div className="flex gap-3 flex-wrap">
            {stageCounts.map(({ stage, count }) => (
              <div key={stage} className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2">
                <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${STAGE_COLORS[stage]}`} />
                <span className="text-sm capitalize text-foreground font-medium">{stage}</span>
                <span className="text-sm font-bold text-foreground">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active records */}
      <div>
        <h2 className="text-sm font-semibold text-foreground mb-3">My Active Records</h2>
        {recentActive.length === 0 ? (
          <div className="rounded-xl border border-border bg-card shadow-sm p-8 text-center text-muted-foreground text-sm">
            No active records assigned to you right now.
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Title</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Type</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Stage</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Updated</th>
                </tr>
              </thead>
              <tbody>
                {recentActive.map((r) => (
                  <tr key={r.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground max-w-[260px]">
                      <Link href={`/tracker/${r.id}`} className="hover:text-primary transition-colors line-clamp-1">
                        {r.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {TYPE_LABELS[r.content_type]}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StageBadge stage={r.stage} />
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {relativeTime(r.updated_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
