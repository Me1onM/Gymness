"use client"

import React from "react"
import { SearchField } from "@heroui/react"
import { IconSearch } from "@/ui/icons"

export interface DataTableToolbarProps {
  searchValue?: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  /** Shown but not usable, e.g. when the API has no search parameter. */
  isSearchDisabled?: boolean
  /** Filter controls — FilterPills / FilterDropdown. */
  filters?: React.ReactNode
  /** Right-aligned result count, e.g. "248 transactions". */
  count?: React.ReactNode
  /** Right-aligned actions after the count (e.g. the page's primary button). */
  actions?: React.ReactNode
  className?: string
}

/**
 * Figma list toolbar (Payments 469:16048): 340×36 search (radius 6 per
 * §8.25; the Member list's radius 11 is legacy), filter controls 10px apart,
 * then a spacer, the label-s count and actions.
 */
export function DataTableToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search…",
  isSearchDisabled,
  filters,
  count,
  actions,
  className,
}: DataTableToolbarProps) {
  return (
    <div
      role="group"
      aria-label="Table controls"
      className={[
        "flex min-h-(--spacing-pill) flex-wrap items-center gap-2.5",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {(onSearchChange || isSearchDisabled) && (
        <SearchField
          aria-label={searchPlaceholder}
          value={searchValue}
          onChange={onSearchChange}
          isDisabled={isSearchDisabled}
          className="w-[340px] shrink-0 opacity-100 data-[disabled=true]:opacity-100"
        >
          <SearchField.Group className="h-(--spacing-pill) w-full gap-2 rounded-md border-(--color-neutral-200) bg-(--color-neutral-0) px-3 shadow-none ring-0 ring-offset-0 outline-none hover:border-(--color-neutral-400) focus-within:border-(--color-teal-500) data-[disabled=true]:bg-(--color-neutral-50) data-[disabled=true]:hover:border-(--color-neutral-200)">
            <IconSearch className="size-[15px] shrink-0 text-(color:--color-neutral-500)" />
            <SearchField.Input
              placeholder={searchPlaceholder}
              className="min-w-0 flex-1 px-0 ps-0 pe-0 text-body-s [color:var(--color-neutral-900)] placeholder:[color:var(--color-neutral-500)]"
            />
            <SearchField.ClearButton className="me-0 size-4 [color:var(--color-neutral-600)]" />
          </SearchField.Group>
        </SearchField>
      )}
      {filters}
      {(count || actions) && (
        <div className="ml-auto flex items-center gap-2.5">
          {count && (
            <span className="text-label-s whitespace-nowrap text-(color:--color-neutral-500)">
              {count}
            </span>
          )}
          {actions}
        </div>
      )}
    </div>
  )
}
