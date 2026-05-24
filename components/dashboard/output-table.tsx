import type { ContentRecord, User } from "@/types"

type Stage = ContentRecord["stage"]
const STAGES: Stage[] = ["research", "scripting", "voiceover", "editing", "published"]

interface OutputTableProps {
  records: ContentRecord[]
  users: User[]
}

export function OutputTable({ records, users }: OutputTableProps) {
  const active = records.filter((r) => !r.deleted)

  const rows = users
    .filter((u) => u.role === "creator" || u.role === "lead")
    .map((user) => {
      const userRecords = active.filter((r) => r.assignee_id === user.id)
      const counts = Object.fromEntries(
        STAGES.map((s) => [s, userRecords.filter((r) => r.stage === s).length])
      ) as Record<Stage, number>
      const total = userRecords.length
      return { user, counts, total }
    })

  return (
    <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40">
            <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">Member</th>
            {STAGES.map((s) => (
              <th key={s} className="text-center px-3 py-3 text-xs font-medium text-muted-foreground capitalize">{s}</th>
            ))}
            <th className="text-center px-3 py-3 text-xs font-medium text-muted-foreground">Total</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ user, counts, total }) => (
            <tr key={user.id} className="border-b border-border last:border-0">
              <td className="px-4 py-3 font-medium text-foreground">{user.display_name}</td>
              {STAGES.map((s) => (
                <td key={s} className="px-3 py-3 text-center text-muted-foreground">
                  {counts[s] || "—"}
                </td>
              ))}
              <td className="px-3 py-3 text-center font-semibold text-foreground">{total || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
