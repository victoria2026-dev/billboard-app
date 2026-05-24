import Link from "next/link"
import { Plus } from "lucide-react"
import { AppShell } from "@/components/app-shell"
import { ContentTable } from "@/components/content/content-table"
import { Button } from "@/components/ui/button"

export default function TrackerPage() {
  return (
    <AppShell>
      <div className="px-4 md:px-8 py-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Content Tracker</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Track all content from research to publish.</p>
          </div>
          <Button asChild data-testid="button-new-record">
            <Link href="/tracker/new">
              <Plus className="h-4 w-4 mr-2" />
              New Record
            </Link>
          </Button>
        </div>
        <ContentTable />
      </div>
    </AppShell>
  )
}
