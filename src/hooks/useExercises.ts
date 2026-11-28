import type { exerciseSchema } from "@gymness/api-contract"
import type { z } from "zod"
import { apiClient } from "@/lib/api-client"
import { queryKeys } from "@/lib/query-keys"

export type Exercise = z.infer<typeof exerciseSchema>

/** The contract's largest page. */
const PAGE_SIZE = 100

/**
 * The whole exercise catalog, for screens that filter it on the client. The
 * first page says how many pages there are; the rest load in parallel.
 */
export function useExerciseCatalog(enabled: boolean) {
  const pageQuery = (page: number) => ({ page, limit: PAGE_SIZE })

  const firstQuery = apiClient.exercises.listExercises.useQuery({
    queryKey: queryKeys.exercises.list(pageQuery(1)),
    queryData: { query: pageQuery(1) },
    enabled,
  })
  const meta =
    firstQuery.data?.status === 200 ? firstQuery.data.body.data.meta : null
  const laterPages = Array.from(
    { length: Math.max(0, (meta?.totalPages ?? 1) - 1) },
    (_, index) => index + 2,
  )

  const restQueries = apiClient.exercises.listExercises.useQueries({
    queries: laterPages.map((page) => ({
      queryKey: queryKeys.exercises.list(pageQuery(page)),
      queryData: { query: pageQuery(page) },
      enabled: enabled && meta !== null,
    })),
  })

  const exercises: Exercise[] = [firstQuery, ...restQueries].flatMap((query) =>
    query.data?.status === 200 ? query.data.body.data.items : [],
  )

  return {
    exercises,
    total: meta?.total ?? exercises.length,
    isLoading:
      firstQuery.isLoading || restQueries.some((query) => query.isLoading),
    isError: firstQuery.isError || restQueries.some((query) => query.isError),
  }
}
