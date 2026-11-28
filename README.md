# Gymness — Staff Portal Workout Library (Frontend Source Showcase)

Frontend extraction of the **Workout Library** module from the Gymness team repository (`main` as of `27 Oct 2026`), preserving the **real client-side API integration without mocked data**.

To keep private team infrastructure confidential while making the module easy to inspect and typecheck standalone, all server applications (`apps/api`), database schemas and migrations (`packages/database`), environment secrets (`.env*`), Docker setup, and unrelated dashboard modules are excluded.

---

## Scope & Attribution

- **Workout Library Module (`dash/workout-library`):** Designed and implemented the Exercises and Muscle Groups directory (`page.tsx`, tables, create/edit modals, unassigned movement warning banner, batch selection bar, bulk reassign workflow, and relational delete guard rules).
- **Later Team Refactors on `main` (`Oct 2026`):** Includes thumbnail/video media previews (`library-thumbnail.tsx`, `library-video.tsx`), detail modals (`exercise-detail-modal.tsx`, `muscle-group-detail-modal.tsx`), image removal handling, and migration onto shared HeroUI-based `@gymness/ui` primitives (`src/ui/`).
- **Real Client Data Flow (No Mocks):**
  - [useWorkoutLibrary.ts](src/app/%28dashboard%29/staff/workout-library/hooks/useWorkoutLibrary.ts) uses the real React Query + `ts-rest` mutations/queries (`apiClient`), full-library catalog pagination (`useExerciseCatalog`), and direct client-side presigned S3/MinIO form uploads (`storage.getPresignedUrl`).
  - [src/contract/index.ts](src/contract/index.ts) extracts only the `exercises`, `muscleGroups`, and `storage` `ts-rest` contracts and Zod schemas referenced by this module.

---

## Project Structure

```text
src/
├── app/
│   ├── (dashboard)/staff/workout-library/
│   │   ├── components/
│   │   │   ├── exercises/          # Toolbar, table, detail modal, create/edit, bulk reassign/delete
│   │   │   ├── muscle-groups/      # Toolbar, table, detail modal, create/edit, delete guards
│   │   │   └── shared/             # Thumbnail fallback & video demo player
│   │   ├── hooks/
│   │   │   └── useWorkoutLibrary.ts # Real ts-rest queries/mutations & presigned upload flow
│   │   └── page.tsx
│   ├── globals.css                 # Tailwind v4 & HeroUI theme tokens
│   ├── layout.tsx
│   └── page.tsx                    # Entry wrapper rendering WorkoutLibraryPage at /
├── components/
│   └── app-provider.tsx            # HeroUI RouterProvider, React Query & ts-rest providers, ToastHost
├── contract/                       # Extracted ts-rest contracts (exercises, muscle-groups, storage)
├── hooks/
│   └── useExercises.ts             # Paginated catalog fetcher (useExerciseCatalog)
├── lib/
│   ├── api-client.ts               # ts-rest React Query client with CSRF header & NEXT_PUBLIC_API_URL
│   ├── format.ts                   # Date formatter ("02 Sep 2026")
│   └── query-keys.ts               # Exercises query key helper
└── ui/                             # Minimal extracted primitives mapped as @gymness/ui
```

---

## Build & Local Preview Notes

```bash
npm install
npm run typecheck
npm run build
```

You can also start the frontend UI with `npm run dev` (requires pointing `NEXT_PUBLIC_API_URL` at the private Gymness backend at `http://localhost:8000` for live data; without a running API server, the directory displays its API error/retry state as designed).
