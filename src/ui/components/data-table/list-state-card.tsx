import React from "react"
import { IconSearch24, IconTriangleAlert24 } from "@/ui/icons"

export type ListState = "loading" | "empty" | "no-results" | "error"

interface ListStateCardBase {
  /** Inside a framed table the card edge is already drawn, so the state drops its own surface. */
  bare?: boolean
  className?: string
}

export interface ListStateCardLoadingProps extends ListStateCardBase {
  type: "loading"
  /** Skeleton bars; Figma draws six. */
  rows?: number
}

export interface ListStateCardMessageProps extends ListStateCardBase {
  type: "empty" | "no-results" | "error"
  title: string
  description?: React.ReactNode
  /** Figma: Clear filters (Secondary) on No results, Retry (Primary) on Error. */
  action?: React.ReactNode
  /** 24px icon; defaults to search (empty / no results) or triangle (error). */
  icon?: React.ReactNode
}

export type ListStateCardProps =
  ListStateCardLoadingProps | ListStateCardMessageProps

const card =
  "rounded-lg border border-(--color-neutral-200) bg-(--color-neutral-0)"

/**
 * Figma "List state card" (45:1581). Loading: six 14px skeleton bars, 16px
 * apart, 20/16 padding. Empty / No results / Error: centred 24px icon,
 * heading-m title, body-s description and an action, 56/24 padding. Copy is
 * per page.
 */
export function ListStateCard(props: ListStateCardProps) {
  const surface = props.bare ? "" : card
  if (props.type === "loading") {
    const rows = props.rows ?? 6
    return (
      <div
        role="status"
        aria-label="Loading"
        className={`${surface} flex flex-col gap-4 px-5 py-4 ${props.className ?? ""}`}
      >
        {Array.from({ length: rows }, (_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="h-3.5 w-full animate-pulse rounded-sm bg-(--color-neutral-200) motion-reduce:animate-none"
          />
        ))}
      </div>
    )
  }

  const Icon = props.type === "error" ? IconTriangleAlert24 : IconSearch24
  return (
    <div
      role={props.type === "error" ? "alert" : "status"}
      className={`${surface} flex flex-col items-center justify-center gap-2 px-6 py-14 text-center ${props.className ?? ""}`}
    >
      {props.icon ?? (
        <Icon className="size-6 shrink-0 text-(color:--color-neutral-900)" />
      )}
      <p className="text-heading-m text-(color:--color-neutral-900)">
        {props.title}
      </p>
      {props.description && (
        <p className="text-body-s text-(color:--color-neutral-500)">
          {props.description}
        </p>
      )}
      {props.action && (
        <div className="mt-0 flex items-center gap-2">{props.action}</div>
      )}
    </div>
  )
}
