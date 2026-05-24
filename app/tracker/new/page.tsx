import { AppShell } from "@/components/app-shell"
import { BigIdeaForm } from "@/components/tracker/big-idea-form"

export default function NewBigIdeaPage() {
  return (
    <AppShell>
      <div className="px-4 md:px-8 py-6">
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-foreground">New Big Idea</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Define the parent concept. Content assets and tasks are added after creation.
          </p>
        </div>
        <BigIdeaForm />
      </div>
    </AppShell>
  )
}
