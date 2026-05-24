"use client"

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts"
import type { ContentRecord } from "@/types"

const STAGE_COLORS = [
  "#f59e0b",  // research — amber
  "#3b82f6",  // scripting — blue
  "#a78bfa",  // voiceover — purple
  "#2dd4bf",  // editing — teal
  "#22c55e",  // published — green
]

const STAGE_LABELS = {
  research: "Research", scripting: "Scripting",
  voiceover: "Voiceover", editing: "Editing", published: "Published",
}

interface StageChartProps {
  records: ContentRecord[]
}

export function StageChart({ records }: StageChartProps) {
  const stages = ["research", "scripting", "voiceover", "editing", "published"] as const
  const data = stages.map((stage, i) => ({
    stage: STAGE_LABELS[stage],
    count: records.filter((r) => !r.deleted && r.stage === stage).length,
    color: STAGE_COLORS[i],
  }))

  return (
    <div className="bg-card border border-border rounded-xl shadow-sm p-5">
      <h3 className="text-sm font-semibold text-foreground mb-4">Stage Distribution</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} barSize={36}>
          <XAxis dataKey="stage" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid var(--border)", background: "var(--card)" }}
            cursor={{ fill: "var(--muted)", opacity: 0.5 }}
          />
          <Bar dataKey="count" name="Records" radius={[4, 4, 0, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
