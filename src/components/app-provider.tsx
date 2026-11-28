"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { QueryClient, QueryClientProvider } from "@ts-rest/react-query/tanstack"
import { RouterProvider } from "@heroui/react"
import { ToastHost } from "@gymness/ui"
import { apiClient } from "@/lib/api-client"

export function AppProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5, // 5 minutes
            refetchOnWindowFocus: false,
          },
        },
      }),
  )

  return (
    // react-aria links (e.g. QuickActionCard href) navigate through the Next router instead of a full reload.
    <RouterProvider navigate={(href) => router.push(href)}>
      <QueryClientProvider client={queryClient}>
        <apiClient.ReactQueryProvider>{children}</apiClient.ReactQueryProvider>
        <ToastHost />
      </QueryClientProvider>
    </RouterProvider>
  )
}
