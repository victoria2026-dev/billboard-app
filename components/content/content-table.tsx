"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowRight, Pencil, Eye } from "lucide-react"
import { StageBadge } from "./stage-badge"
import { ContentFilters, type FilterState } from "./content-filters"
import { useMockUser } from "@/context/mock-user-context"
import storage from "@/lib/storage"
import { relativeTime, getInitials, getStageAssignee } from "@/lib/utils"
import type { ContentRecord, User } from "@/types"

const CONTENT_TYPE_LABELS: Record<string, string> = {
  short_video: "Short Video", long_video: "Long Video",
  photo_set: "Photo Set", written_post: "Written Post", other: "Other",
}

const PLATFORM_ICONS: Record<string, string> = {
  youtube: "YT", tiktok: "TK", instagram: "IG",
  lark: "LK", internal: "IN", other: "OT",
}

function AssigneeChip({ user }: { user: User | undefined }) {
  if (!user) return <span className="text-muted-foreground text-xs">—</span>
  return (
    <span className="flex items-center gap-1.5" data-testid="text-assignee">
      <span className="inline-flex h-6 w-6 rounded-full bg-primary/10 text-primary items-center justify-center text-[10px] font-semibold shrink-0">
        {getInitials(user.display_name)}
      </span>
      <span className="text-sm text-foreground">{user.display_name}</span>
    </span>
  )
}

export function ContentTable() {
  const { mockUser } = useMockUser()
  const [records, setRecords] = useState<ContentRecord[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [filters, setFilters] = useState<FilterState>({
    assignee: "", stage: "", contentType: "", platform: "", view: "active",
  })

  useEffect(() => {
    setRecords(storage.getRecords())
    setUsers(storage.getUsers())
  }, [])

  const userMap = Object.fromEntries(users.map((u) => [u.id, u]))

  const filtered = records.filter((r) => {
    if (r.deleted) return false
    if (filters.view === "active" && r.stage === "published") return false
    if (filters.view === "published" && r.stage !== "published") return false
    if (filters.assignee && getStageAssignee(r, r.stage) !== filters.assignee) return false
    if (filters.stage && r.stage !== filters.stage) return false
    if (filters.contentType && r.content_type !== filters.contentType) return false
    if (filters.platform && !r.platforms.includes(filters.platform as ContentRecord["platforms"][number])) return false
    return true
  })

  const canEdit = (record: ContentRecord) => {
    if (mockUser.role === "leadership") return false
    if (mockUser.role === "creator") return getStageAssignee(record, record.stage) === mockUser.id
    return true
  }

  return (
    <div className="flex flex-col gap-4">
      <ContentFilters users={users} filters={filters} onChange={setFilters} />

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <p className="text-sm">No records match the current filters.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Title</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Type</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Assignee</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Stage</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Platforms</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Content ID</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Updated</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((record) => (
                  <tr
                    key={record.id}
                    data-testid={`row-content-${record.id}`}
                    className="group/row border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-4 py-3 max-w-[280px]">
                      <Link
                        href={`/tracker/${record.id}`}
                        className="font-medium text-foreground hover:text-primary transition-colors line-clamp-1 flex items-center gap-1"
                      >
                        {record.title}
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-0 -translate-x-1 group-hover/row:opacity-100 group-hover/row:translate-x-0 transition-all" />
                      </Link>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-xs text-muted-foreground">{CONTENT_TYPE_LABELS[record.content_type]}</span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <AssigneeChip user={userMap[getStageAssignee(record, record.stage)]} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StageBadge stage={record.stage} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 flex-wrap">
                        {record.platforms.map((p) => (
                          <span key={p} className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-medium">
                            {PLATFORM_ICONS[p]}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {record.order_reference ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {relativeTime(record.updated_at)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 opacity-0 group-hover/row:opacity-100 transition-opacity">
                        <Link
                          href={`/tracker/${record.id}`}
                          className="p-1.5 rounded-md hover:bg-muted transition-colors"
                          title="View"
                        >
                          <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                        </Link>
                        {canEdit(record) && (
                          <Link
                            href={`/tracker/${record.id}?edit=1`}
                            className="p-1.5 rounded-md hover:bg-muted transition-colors"
                            title="Edit"
                          >
                            <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
