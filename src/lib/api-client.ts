import { apiRouter } from "@gymness/api-contract"
import { initTsrReactQuery } from "@ts-rest/react-query/v5"

function getCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop()?.split(";").shift()
  return undefined
}

function getCsrfToken(): string | undefined {
  return getCookie("csrf_token")
}

const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
const baseUrl = rawApiUrl.endsWith("/api") ? rawApiUrl : `${rawApiUrl}/api`

export const apiClient = initTsrReactQuery(apiRouter, {
  baseUrl,
  baseHeaders: {
    "X-CSRF-TOKEN": () => getCsrfToken() ?? "",
  },
  credentials: "include",
})
