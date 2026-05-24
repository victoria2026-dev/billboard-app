"use client"

import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { AppShell } from "@/components/app-shell"
import { Button } from "@/components/ui/button"
import storage from "@/lib/storage"
import { cn } from "@/lib/utils"
import type { BigIdea, ContentAsset, ContentTask } from "@/types"

const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"]
const DAY_HEADERS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]

function getDaysInMonth(year: number, month: number) { return new Date(year, month + 1, 0).getDate() }
function getFirstDayOfMonth(year: number, month: number) { return new Date(year, month, 1).getDay() }
function toDateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
}

// ── Event chip types & colors ─────────────────────────────────────────────────
type CalEvent =
  | { kind: "idea";  id: string; title: string }
  | { kind: "asset"; id: string; title: string; bigIdeaId: string }
  | { kind: "task";  id: string; title: string; bigIdeaId: string }

const EVENT_STYLES = {
  idea:  "bg-violet-100  text-violet-800  border-violet-200  dark:bg-violet-900/30  dark:text-violet-300  dark:border-violet-800",
  asset: "bg-blue-100    text-blue-800    border-blue-200    dark:bg-blue-900/30    dark:text-blue-300    dark:border-blue-800",
  task:  "bg-amber-100   text-amber-800   border-amber-200   dark:bg-amber-900/30   dark:text-amber-300   dark:border-amber-800",
}
const EVENT_DOTS = {
  idea:  "bg-violet-400",
  asset: "bg-blue-400",
  task:  "bg-amber-400",
}
const EVENT_LABELS = {
  idea:  "Big Idea",
  asset: "Asset",
  task:  "Task",
}

function EventChip({ event }: { event: CalEvent }) {
  const href = event.kind === "idea"
    ? `/tracker/${event.id}`
    : `/tracker/${event.bigIdeaId}`

  return (
    <Link
      href={href}
      className={cn(
        "block rounded-md border px-1.5 py-1 text-[11px] leading-tight hover:opacity-80 transition-opacity truncate",
        EVENT_STYLES[event.kind]
      )}
    >
      <span className="font-medium opacity-60 block">{EVENT_LABELS[event.kind]}</span>
      <span className="font-semibold block truncate">{event.title}</span>
    </Link>
  )
}

export default function CalendarPage() {
  const today = new Date()
  const [year,  setYear]  = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const [ideas,  setIdeas]  = useState<BigIdea[]>([])
  const [assets, setAssets] = useState<ContentAsset[]>([])
  const [tasks,  setTasks]  = useState<ContentTask[]>([])

  useEffect(() => {
    setIdeas(storage.getBigIdeas())
    setAssets(storage.getContentAssets())
    setTasks(storage.getContentTasks())
  }, [])

  const prevMonth = useCallback(() => {
    if (month === 0) { setYear((y) => y - 1); setMonth(11) } else setMonth((m) => m - 1)
  }, [month])
  const nextMonth = useCallback(() => {
    if (month === 11) { setYear((y) => y + 1); setMonth(0) } else setMonth((m) => m + 1)
  }, [month])

  // Build day → events map
  const eventsByDay: Record<string, CalEvent[]> = {}

  const addEvent = (date: string | null | undefined, event: CalEvent) => {
    if (!date) return
    if (!eventsByDay[date]) eventsByDay[date] = []
    eventsByDay[date].push(event)
  }

  ideas.filter((i) => !i.deleted && i.publish_goal_date).forEach((i) =>
    addEvent(i.publish_goal_date, { kind: "idea", id: i.id, title: i.title })
  )
  assets.filter((a) => !a.deleted && a.publish_date).forEach((a) =>
    addEvent(a.publish_date, { kind: "asset", id: a.id, title: a.content_title, bigIdeaId: a.big_idea_id })
  )
  tasks.filter((t) => t.due_date).forEach((t) => {
    const asset = assets.find((a) => a.id === t.asset_id)
    if (asset) addEvent(t.due_date, { kind: "task", id: t.id, title: t.task_title, bigIdeaId: asset.big_idea_id })
  })

  const daysInMonth = getDaysInMonth(year, month)
  const firstDay    = getFirstDayOfMonth(year, month)
  const totalCells  = Math.ceil((firstDay + daysInMonth) / 7) * 7
  const todayKey    = toDateKey(today.getFullYear(), today.getMonth(), today.getDate())

  // Sidebar stats
  const monthEvents = Object.entries(eventsByDay).filter(([d]) => {
    const [y, m] = d.split("-").map(Number)
    return y === year && m === month + 1
  }).flatMap(([, events]) => events)

  // Upcoming (all event types)
  const upcoming = Object.entries(eventsByDay)
    .filter(([d]) => d >= todayKey)
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([date, events]) => events.map((e) => ({ ...e, date })))
    .slice(0, 6)

  return (
    <AppShell>
      <div className="px-4 md:px-8 py-6 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Content Calendar</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Big Idea goal dates, asset publish dates, and task due dates.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="outline" size="icon" onClick={prevMonth}><ChevronLeft className="h-4 w-4" /></Button>
            <span className="text-sm font-semibold text-foreground w-36 text-center">{MONTH_NAMES[month]} {year}</span>
            <Button variant="outline" size="icon" onClick={nextMonth}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Calendar grid */}
          <div className="flex-1 min-w-0">
            <div className="grid grid-cols-7 mb-1">
              {DAY_HEADERS.map((d) => (
                <div key={d} className="py-2 text-center text-xs font-medium text-muted-foreground">{d}</div>
              ))}
            </div>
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
                        <span className={cn(
                          "text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full self-end shrink-0",
                          isToday ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                        )}>
                          {dayNum}
                        </span>
                        {dayEvents.map((event, idx) => (
                          <EventChip key={`${event.kind}-${event.id}-${idx}`} event={event} />
                        ))}
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="hidden lg:flex flex-col gap-4 w-52 shrink-0">
            {/* Month stats */}
            <div className="bg-card border border-border rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-semibold text-foreground uppercase tracking-wide">{MONTH_NAMES[month]}</h3>
              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Big Ideas</span>
                  <span className="font-medium text-foreground">{monthEvents.filter((e) => e.kind === "idea").length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Assets</span>
                  <span className="font-medium text-foreground">{monthEvents.filter((e) => e.kind === "asset").length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tasks Due</span>
                  <span className="font-medium text-foreground">{monthEvents.filter((e) => e.kind === "task").length}</span>
                </div>
              </div>
            </div>

            {/* Legend */}
            <div className="bg-card border border-border rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-semibold text-foreground uppercase tracking-wide">Legend</h3>
              <div className="space-y-2">
                {(["idea","asset","task"] as const).map((k) => (
                  <div key={k} className="flex items-center gap-2">
                    <span className={cn("h-2.5 w-2.5 rounded-full shrink-0", EVENT_DOTS[k])} />
                    <span className="text-sm text-muted-foreground">{EVENT_LABELS[k]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Upcoming */}
            {upcoming.length > 0 && (
              <div className="bg-card border border-border rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-semibold text-foreground uppercase tracking-wide">Upcoming</h3>
                <div className="space-y-2">
                  {upcoming.map((e, idx) => {
                    const [, , dd] = e.date.split("-")
                    return (
                      <Link
                        key={idx}
                        href={e.kind === "idea" ? `/tracker/${e.id}` : `/tracker/${e.bigIdeaId}`}
                        className="flex items-start gap-2 group/up"
                      >
                        <span className={cn("h-2 w-2 rounded-full mt-1.5 shrink-0", EVENT_DOTS[e.kind])} />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-foreground line-clamp-1 group-hover/up:text-primary transition-colors">{e.title}</p>
                          <p className="text-[10px] text-muted-foreground">{EVENT_LABELS[e.kind]} · {MONTH_NAMES[month].slice(0,3)} {parseInt(dd, 10)}</p>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </AppShell>
  )
}
