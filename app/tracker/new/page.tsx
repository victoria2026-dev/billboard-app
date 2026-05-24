import { AppShell } from "@/components/app-shell"
import { ContentForm } from "@/components/content/content-form"

export default function NewRecordPage() {
  return (
    <AppShell>
      <div className="px-4 md:px-8 py-6">
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-foreground">New Record</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Add a new content record to the tracker.</p>
        </div>
        <ContentForm />
      </div>
    </AppShell>
  )
}
