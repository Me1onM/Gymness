import WorkoutLibraryPage from "./(dashboard)/staff/workout-library/page"

export default function HomePage() {
  return (
    <main className="min-h-screen bg-canvas">
      <header className="border-b border-border bg-(--color-neutral-0)">
        <div className="mx-auto flex h-topbar max-w-content items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-(--color-teal-500)" />
            <h1 className="text-heading-m text-foreground">Workout library</h1>
            <span className="hidden text-body-s text-(--color-neutral-500) sm:inline">
              · Movement catalog &amp; muscle group directory
            </span>
          </div>
          <span className="rounded-full border border-border bg-(--color-neutral-50) px-2.5 py-1 font-mono text-label-s text-(--color-neutral-600)">
            API: /api
          </span>
        </div>
      </header>
      <div className="mx-auto w-full max-w-content px-4 py-6 sm:px-6">
        <WorkoutLibraryPage />
      </div>
    </main>
  )
}
