"use client"

import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { AppShell } from "@/components/app-shell"
import { Button } from "@/components/ui/button"
import storage from "@/lib/storage"
import { cn, getInitials } from "@/lib/utils"
import type { ContentRecord, User } from "@/types"

// ── Color map by content type ──────────────────────────────────────────────
const TYPE_COLORS: Record<string, { pill: string; dot: string; label: string }> = {
  short_video:  { pill: "bg-rose-100   text-rose-800   border-rose-200   dark:bg-rose-900/30   dark:text-rose-300   dark:border-rose-800",   dot: "bg-rose-400",   label: "Short Video"  },
  long_video:   { pill: "bg-blue-100   text-blue-800   border-blue-200   dark:bg-blue-900/30   dark:text-blue-300   dark:border-blue-800",   dot: "bg-blue-400",   label: "Long Video"   },
  photo_set:    { pill: "bg-teal-100   text-teal-800   border-teal-200   dark:bg-teal-900/30   dark:text-teal-300   dark:border-teal-800",   dot: "bg-teal-400",   label: "Photo Set"    },
  written_post: { pill: "bg-amber-100  text-amber-800  border-amber-200  dark:bg-amber-900/30  dark:text-amber-300  dark:border-amber-800",  dot: "bg-amber-400",  label: "Written Post" },
  other:        { pill: "bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-800", dot: "bg-purple-400", label: "Other"        },
}

const STAGE_LABELS: Record<string, string> = {
  research: "Research", scripting: "Scripting",
  voiceover: "Voiceover", editing: "Editing", published: "Published",
}

const MONTH_NAMES = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
]

const DAY_HEADERS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}
function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay()
}
function toDateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
}

// ── Event chip ────────────────────────────────────────────────────────────
function EventChip({ record, userMap }: { record: ContentRecord; userMap: Record<string, User> }) {
  const colors = TYPE_COLORS[record.content_type] ?? TYPE_COLORS.other
  const assignee = userMap[record.assignee_id]
  return (
    <Link
      href={`/tracker/${record.id}`}
      className={cn(
        "group/chip block rounded-md border px-1.5 py-1 text-[11px] leading-tight hover:opacity-90 transition-opacity",
        colors.pill
      )}
    >
      <span className="font-medium opacity-60 block truncate">{colors.label}</span>
      <span className="font-semibold block truncate">{record.title}</span>
      <div className="flex items-center justify-between mt-0.5 gap-1">
        <span className="capitalize opacity-70 text-[10px]">{STAGE_LABELS[record.stage]}</span>
        {assignee && (
          <span className="inline-flex h-3.5 w-3.5 rounded-full bg-black/10 dark:bg-white/10 items-center justify-center text-[9px] font-semibold shrink-0">
            {getInitials(assignee.display_name)}
          </span>
        )}
      </div>
    </Link>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────
export default function CalendarPage() {
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const [records, setRecords] = useState<ContentRecord[]>([])
  const [users, setUsers] = useState<User[]>([])

  useEffect(() => {
    setRecords(storage.getRecords())
    setUsers(storage.getUsers())
  }, [])

  const userMap = Object.fromEntries(users.map((u) => [u.id, u]))

  const prevMonth = useCallback(() => {
    if (month === 0) { setYear((y) => y - 1); setMonth(11) }
    else setMonth((m) => m - 1)
  }, [month])

  const nextMonth = useCallback(() => {
    if (month === 11) { setYear((y) => y + 1); setMonth(0) }
    else setMonth((m) => m + 1)
  }, [month])

  // Build day→records map for the current month view
  const eventsByDay = records
    .filter((r) => !r.deleted && r.planned_publish_date)
    .reduce<Record<string, ContentRecord[]>>((acc, r) => {
      const d = r.planned_publish_date!
      if (!acc[d]) acc[d] = []
      acc[d].push(r)
      return acc
    }, {})

  const daysInMonth = getDaysInMonth(year, month)
  const firstDay = getFirstDayOfMonth(year, month)
  // Total cells = leading blanks + days, rounded up to full weeks
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7

  const todayKey = toDateKey(today.getFullYear(), today.getMonth(), today.getDate())

  // Summary counts for this month
  const thisMonthRecords = records.filter((r) => {
    if (r.deleted || !r.planned_publish_date) return false
    const [y, m] = r.planned_publish_date.split("-").map(Number)
    return y === year && m === month + 1
  })

  return (
    <AppShell>
      <div className="px-4 md:px-8 py-6 space-y-6">

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Content Calendar</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Planned publish dates for all content. Set a date in the record form.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="outline" size="icon" onClick={prevMonth} aria-label="Previous month">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-semibold text-foreground w-36 text-center">
              {MONTH_NAMES[month]} {year}
            </span>
            <Button variant="outline" size="icon" onClick={nextMonth} aria-label="Next month">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex gap-6">
          {/* ── Calendar grid ─────────────────────────────────────────── */}
          <div className="flex-1 min-w-0">
            {/* Day-of-week headers */}
            <div className="grid grid-cols-7 mb-1">
              {DAY_HEADERS.map((d) => (
                <div key={d} className="py-2 text-center text-xs font-medium text-muted-foreground">
                  {d}
                </div>
              ))}
            </div>

            {/* Grid cells */}
            <div className="grid grid-cols-7 border-l border-t border-border rounded-xl overflow-hidden">
              {Array.from({ length: totalCells }).map((_, i) => {
                const dayNum = i - firstDay + 1
                const isCurrentMonth = dayNum >= 1 && dayNum <= daysInMonth
                const dateKey = isCurrentMonth ? toDateKey(year, month, dayNum) : null
                const dayEvents = dateKey ? (eventsByDay[dateKey] ?? []) : []
                const isToday = dateKey === todayKey

                return (
                  <div
                    key={i}
                    className={cn(
                      "min-h-[100px] border-r border-b border-border p-1.5 flex flex-col gap-1",
                      !isCurrentMonth && "bg-muted/30",
                      isToday && "bg-primary/5"
                    )}
                  >
                    {isCurrentMonth && (
                      <>
                        <span
                          className={cn(
                            "text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full self-end shrink-0",
                            isToday
                              ? "bg-primary text-primary-foreground"
                              : "text-muted-foreground"
                          )}
                        >
                          {dayNum}
                        </span>
                        {dayEvents.map((r) => (
                          <EventChip key={r.id} record={r} userMap={userMap} />
                        ))}
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* ── Sidebar legend ────────────────────────────────────────── */}
          <aside className="hidden lg:flex flex-col gap-4 w-52 shrink-0">

            {/* This month stats */}
            <div className="bg-card border border-card-border rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-semibold text-foreground uppercase tracking-wide">
                {MONTH_NAMES[month]}
              </h3>
              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Scheduled</span>
                  <span className="font-medium text-foreground">{thisMonthRecords.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Published</span>
                  <span className="font-medium text-foreground">
                    {thisMonthRecords.filter((r) => r.stage === "published").length}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">In progress</span>
                  <span className="font-medium text-foreground">
                    {thisMonthRecords.filter((r) => r.stage !== "published").length}
                  </span>
                </div>
              </div>
            </div>

            {/* Content type legend */}
            <div className="bg-card border border-card-border rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-semibold text-foreground uppercase tracking-wide">Content Type</h3>
              <div className="space-y-2">
                {Object.entries(TYPE_COLORS).map(([type, colors]) => (
                  <div key={type} className="flex items-center gap-2">
                    <span className={cn("h-2.5 w-2.5 rounded-full shrink-0", colors.dot)} />
                    <span className="text-sm text-muted-foreground">{colors.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Upcoming */}
            {(() => {
              const upcoming = records
                .filter((r) => !r.deleted && r.planned_publish_date && r.planned_publish_date >= todayKey)
                .sort((a, b) => a.planned_publish_date!.localeCompare(b.planned_publish_date!))
                .slice(0, 5)
              if (upcoming.length === 0) return null
              return (
                <div className="bg-card border border-card-border rounded-xl p-4 space-y-3">
                  <h3 className="text-xs font-semibold text-foreground uppercase tracking-wide">Upcoming</h3>
                  <div className="space-y-2">
                    {upcoming.map((r) => {
                      const colors = TYPE_COLORS[r.content_type] ?? TYPE_COLORS.other
                      const [, , dd] = r.planned_publish_date!.split("-")
                      return (
                        <Link
                          key={r.id}
                          href={`/tracker/${r.id}`}
                          className="flex items-start gap-2 group/up"
                        >
                          <span className={cn("h-2 w-2 rounded-full mt-1.5 shrink-0", colors.dot)} />
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-foreground line-clamp-1 group-hover/up:text-primary transition-colors">
                              {r.title}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {MONTH_NAMES[month].slice(0, 3)} {parseInt(dd, 10)}
                            </p>
                          </div>
                        </Link>
                      )
                    })}
                  </div>
                </div>
              )
            })()}
          </aside>
        </div>

        {/* Mobile: compact upcoming list */}
        <div className="lg:hidden space-y-3">
          <h2 className="text-sm font-semibold text-foreground">
            Scheduled in {MONTH_NAMES[month]}
          </h2>
          {thisMonthRecords.length === 0 ? (
            <p className="text-sm text-muted-foreground">No content scheduled this month.</p>
          ) : (
            <div className="space-y-2">
              {thisMonthRecords
                .sort((a, b) => a.planned_publish_date!.localeCompare(b.planned_publish_date!))
                .map((r) => {
                  const colors = TYPE_COLORS[r.content_type] ?? TYPE_COLORS.other
                  const [, , dd] = r.planned_publish_date!.split("-")
                  const assignee = userMap[r.assignee_id]
                  return (
                    <Link
                      key={r.id}
                      href={`/tracker/${r.id}`}
                      className={cn("flex items-center gap-3 rounded-lg border px-3 py-2.5", colors.pill)}
                    >
                      <span className="text-sm font-bold w-6 text-center shrink-0">
                        {parseInt(dd, 10)}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{r.title}</p>
                        <p className="text-xs opacity-70">{colors.label} · {STAGE_LABELS[r.stage]}</p>
                      </div>
                      {assignee && (
                        <span className="text-xs opacity-70 shrink-0">{assignee.display_name}</span>
                      )}
                    </Link>
                  )
                })}
            </div>
          )}
        </div>

      </div>
    </AppShell>
  )
}
