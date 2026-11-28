"use client"

import React from "react"
import { Button as HeroButton } from "@heroui/react"
import { tv } from "@/ui/lib/tv"
import { IconChevronRight } from "@/ui/icons"

type PageItem = number | "ellipsis-start" | "ellipsis-end"

/** 1 2 3 … 10 at the start, 1 … 4 5 6 … 10 in the middle, 1 … 8 9 10 at the end. */
export function getPageItems(page: number, pageCount: number): PageItem[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1)
  const pages = new Set([1, pageCount, page - 1, page, page + 1])
  if (page <= 2) [2, 3].forEach((p) => pages.add(p))
  if (page >= pageCount - 1)
    [pageCount - 2, pageCount - 1].forEach((p) => pages.add(p))
  const sorted = [...pages]
    .filter((p) => p >= 1 && p <= pageCount)
    .sort((a, b) => a - b)

  const items: PageItem[] = []
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1]
    if (prev !== undefined && p - prev === 2) items.push(p - 1)
    else if (prev !== undefined && p - prev > 2)
      items.push(p < page ? "ellipsis-start" : "ellipsis-end")
    items.push(p)
  })
  return items
}

/** Figma Pagination (418:46550): 28px square prev/next with a neutral-200 border; pages 28 high, 10px padding, label-s; current on Brand-Primary. */
const pageButtonStyles = tv({
  base: [
    "h-7 min-w-0 rounded-md text-label-s font-semibold",
    "active:transform-none data-[pressed=true]:transform-none data-[focus-visible=true]:ring-offset-0",
    "disabled:opacity-100",
  ],
  variants: {
    kind: {
      page: "px-2.5 [--button-bg:transparent] [--button-bg-hover:var(--color-neutral-100)] [--button-bg-pressed:var(--color-neutral-200)] [--button-fg:var(--color-neutral-700)]",
      current:
        "px-2.5 [--button-bg:var(--color-teal-500)] [--button-bg-hover:var(--color-teal-500)] [--button-bg-pressed:var(--color-teal-500)] [--button-fg:var(--color-neutral-0)]",
      step: [
        "size-7 border border-(--color-neutral-200) p-0 [&_svg]:m-0",
        "[--button-bg:transparent] [--button-bg-hover:var(--color-neutral-100)] [--button-bg-pressed:var(--color-neutral-200)] [--button-fg:var(--color-neutral-600)]",
        "disabled:[--button-fg:var(--color-neutral-300)]",
      ],
    },
  },
})

export interface PaginationProps {
  /** 1-based. */
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  className?: string
}

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  className,
}: PaginationProps) {
  if (total <= 0) return null
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const start = (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)
  const number = (value: number) => value.toLocaleString("en-US")

  return (
    <nav
      aria-label="Pagination"
      className={["flex h-7 items-center", className].filter(Boolean).join(" ")}
    >
      <p className="flex items-center gap-1 ps-2.5 text-body-s whitespace-nowrap text-(color:--color-neutral-500)">
        Showing
        <span className="text-label-m text-(color:--color-neutral-900)">
          {number(start)}–{number(end)}
        </span>
        of
        <span className="text-label-m text-(color:--color-neutral-900)">
          {number(total)}
        </span>
      </p>
      <div className="ml-auto flex items-center gap-1">
        <HeroButton
          variant="ghost"
          isIconOnly
          aria-label="Previous page"
          isDisabled={page <= 1}
          onPress={() => onPageChange(page - 1)}
          className={pageButtonStyles({ kind: "step" })}
        >
          <IconChevronRight className="size-3.5 rotate-180" />
        </HeroButton>
        {getPageItems(page, pageCount).map((item) =>
          typeof item === "number" ? (
            <HeroButton
              key={item}
              variant="ghost"
              aria-label={`Page ${item}`}
              aria-current={item === page ? "page" : undefined}
              onPress={() => onPageChange(item)}
              className={pageButtonStyles({
                kind: item === page ? "current" : "page",
              })}
            >
              {item}
            </HeroButton>
          ) : (
            <span
              key={item}
              aria-hidden="true"
              className="px-0.5 text-body-s text-(color:--color-neutral-500)"
            >
              …
            </span>
          ),
        )}
        <HeroButton
          variant="ghost"
          isIconOnly
          aria-label="Next page"
          isDisabled={page >= pageCount}
          onPress={() => onPageChange(page + 1)}
          className={pageButtonStyles({ kind: "step" })}
        >
          <IconChevronRight className="size-3.5" />
        </HeroButton>
      </div>
    </nav>
  )
}
