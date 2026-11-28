"use client"

import React from "react"
import { Tabs as HeroTabs } from "@heroui/react"
import { tv } from "@/ui/lib/tv"

export type TabsVariant = "underline" | "pill"

export interface TabItem {
  id: string
  label: React.ReactNode
  isDisabled?: boolean
}

const tabListStyles = tv({
  base: "flex w-auto min-w-0 flex-row items-center p-0",
  variants: {
    variant: {
      underline: "gap-6",
      pill: "gap-2",
    },
  },
})

/**
 * underline — Figma "Tab item" (107:1988): 40 high, label-m, 2px underline;
 * default neutral-700, hover neutral-900 over a neutral-200 line, selected
 * teal-600 text and line.
 * pill — Figma "Sub tab item" (124:2974): 28 high pill, label-s; default
 * neutral-600, hover neutral-100 fill, selected neutral-900 fill, disabled
 * neutral-300.
 */
const tabStyles = tv({
  base: [
    "relative z-auto w-auto min-w-0 whitespace-nowrap opacity-100 outline-none",
    "data-[hovered=true]:opacity-100",
    "data-[focus-visible=true]:ring-2 data-[focus-visible=true]:ring-(--color-teal-500) data-[focus-visible=true]:ring-offset-0",
    "data-[disabled=true]:opacity-100 data-[disabled=true]:[color:var(--color-neutral-300)]",
  ],
  variants: {
    variant: {
      underline: [
        "h-10 flex-col items-center justify-start rounded-none px-0.5 pt-3 pb-0 text-label-m font-semibold",
        "[color:var(--color-neutral-700)]",
        "data-[hovered=true]:not-data-[selected=true]:[color:var(--color-neutral-900)] data-[hovered=true]:not-data-[selected=true]:shadow-[inset_0_-2px_0_var(--color-neutral-200)]",
        "data-[selected=true]:[color:var(--color-teal-600)] data-[selected=true]:shadow-[inset_0_-2px_0_var(--color-teal-600)]",
      ],
      pill: [
        "h-7 items-center justify-center rounded-full px-3 text-label-s font-semibold",
        "[color:var(--color-neutral-600)]",
        "data-[hovered=true]:not-data-[selected=true]:bg-(--color-neutral-100) data-[hovered=true]:not-data-[selected=true]:[color:var(--color-neutral-900)]",
        "data-[selected=true]:bg-(--color-teal-700) data-[selected=true]:[color:var(--color-neutral-0)]",
      ],
    },
  },
})

export interface TabsProps {
  "aria-label": string
  items: TabItem[]
  variant?: TabsVariant
  selectedKey?: string
  defaultSelectedKey?: string
  onSelectionChange?: (key: string) => void
  /** Right-aligned content on the tab row (Reports: date range + Export CSV). */
  actions?: React.ReactNode
  /** `TabPanel`s keyed by tab id. Omit when the tabs drive routes instead. */
  children?: React.ReactNode
  /**
   * Page tabs on a white band flush under the TopBar, pinned there while the
   * page scrolls, bled to the page column's edges with a 1px rule underneath;
   * `actions` move to a row below,
   * right-aligned. Only for the first thing on a page inside the app shell,
   * whose 56px top padding the band pulls up into.
   */
  banded?: boolean
  /** With `banded`, keep `actions` on the band row, right-aligned, instead of a row below. */
  actionsInBand?: boolean
  className?: string
}

/**
 * Spread shadows paint the white band and its rule past the content width;
 * clip-path keeps them to one row. It sticks under the TopBar, overlapping
 * the bar's bottom rule by 1px so only the band's own rule shows.
 */
const BAND =
  "-mt-14 bg-(--color-neutral-0) shadow-[0_0_0_100vmax_var(--color-neutral-0),0_1px_0_100vmax_var(--color-neutral-200)] [clip-path:inset(0_-100vmax_-1px)]"
const STICKY = "sticky top-[calc(var(--spacing-topbar)-1px)] z-40"

/**
 * A panel's minimum height is the larger of a floor (about a screen under
 * banded tabs, 24rem for tabs inside a page) and, for tabs inside a page, the
 * height of the panel it replaced, held while the new one loads, so nothing
 * below jolts. Banded tabs instead scroll back to the top on a switch.
 */
const PANEL_MIN =
  "[&>[data-slot=tabs-panel]]:min-h-[max(var(--tab-floor),var(--tab-hold))]"
const BANDED_FLOOR = "calc(100dvh - var(--spacing-topbar) - 8rem)"
const NESTED_FLOOR = "24rem"
/** Longest a previous panel's height is held if the new one never grows into it. */
const HOLD_MS = 2000

const panelOf = (root: HTMLElement | null) =>
  root?.querySelector<HTMLElement>(":scope > [data-slot=tabs-panel]") ?? null

/** Height of what a panel holds, ignoring its own min-height. */
function contentHeight(panel: HTMLElement) {
  const top = panel.getBoundingClientRect().top
  let bottom = top
  for (const child of Array.from(panel.children)) {
    bottom = Math.max(bottom, child.getBoundingClientRect().bottom)
  }
  return bottom - top
}

/** Stands in for a banded tab row while its page is still loading, so the content below doesn't jump when the tabs arrive. */
export function TabBandPlaceholder() {
  return <div aria-hidden className={`${BAND} h-10`} />
}

/**
 * Holds a page's height while it is still loading, so the page doesn't
 * collapse and then push everything down when its content arrives.
 */
export function PagePlaceholder() {
  return (
    <div
      aria-hidden
      className="min-h-[calc(100dvh-var(--spacing-topbar)-5.5rem)]"
    />
  )
}

/**
 * Page tabs (underline) and sub-tabs (pill). Figma: peer views of one
 * object, at most six, left-aligned; sub-tabs nest one level inside a tab
 * panel at most. Spacing to the panel is the root gap (16 by default).
 */
export function Tabs({
  items,
  variant = "underline",
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  actions,
  children,
  banded = false,
  actionsInBand = false,
  className,
  ...rest
}: TabsProps) {
  const list = (
    <HeroTabs.List
      aria-label={rest["aria-label"]}
      className={tabListStyles({ variant })}
    >
      {items.map((item) => (
        <HeroTabs.Tab
          key={item.id}
          id={item.id}
          isDisabled={item.isDisabled}
          className={tabStyles({ variant })}
        >
          {item.label}
        </HeroTabs.Tab>
      ))}
    </HeroTabs.List>
  )

  const isBareBand = banded && !children && !actions
  const rootRef = React.useRef<HTMLDivElement>(null)
  const [heldHeight, setHeldHeight] = React.useState<number | null>(null)

  const handleSelectionChange = (key: React.Key) => {
    const panel = panelOf(rootRef.current)
    if (children && panel) {
      // Page-level tabs open a new tab from its top, so there is no scroll
      // position to protect and nothing below to jolt: holding the old height
      // would only leave blank page under a shorter tab.
      if (banded) {
        if (window.scrollY > 0) window.scrollTo({ top: 0 })
      } else {
        setHeldHeight(panel.offsetHeight)
      }
    }
    onSelectionChange?.(String(key))
  }

  // Release the held height once the new panel has grown into it, or after HOLD_MS.
  React.useEffect(() => {
    if (heldHeight === null) return
    const panel = panelOf(rootRef.current)
    const release = () => setHeldHeight(null)
    const timer = window.setTimeout(release, HOLD_MS)
    if (!panel) return () => window.clearTimeout(timer)
    const observer = new ResizeObserver(() => {
      if (contentHeight(panel) >= heldHeight) release()
    })
    for (const child of Array.from(panel.children)) observer.observe(child)
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
    }
  }, [heldHeight, selectedKey])

  const tabs = (
    <HeroTabs
      selectedKey={selectedKey}
      defaultSelectedKey={defaultSelectedKey}
      ref={rootRef}
      onSelectionChange={handleSelectionChange}
      style={
        {
          "--tab-floor": banded
            ? BANDED_FLOOR
            : children
              ? NESTED_FLOOR
              : "0px",
          "--tab-hold": heldHeight === null ? "0px" : `${heldHeight}px`,
        } as React.CSSProperties
      }
      className={["flex flex-col gap-4", children ? PANEL_MIN : "", className]
        .filter(Boolean)
        .join(" ")}
    >
      {isBareBand ? (
        list
      ) : banded ? (
        <>
          <div
            className={`${BAND} ${STICKY} ${actionsInBand ? "flex items-center gap-3" : ""}`}
          >
            {list}
            {actions && actionsInBand && (
              <div className="ml-auto flex items-center gap-3">{actions}</div>
            )}
          </div>
          {actions && !actionsInBand && (
            <div className="flex items-center justify-end gap-3">{actions}</div>
          )}
        </>
      ) : actions ? (
        <div className="flex h-10 items-center gap-3">
          {list}
          <div className="ml-auto flex items-center gap-3">{actions}</div>
        </div>
      ) : (
        list
      )}
      {children}
    </HeroTabs>
  )

  // Route tabs have no panels or actions, so the band is a wrapper that
  // sticks within the page. It is our own element because HeroUI's tabs
  // stylesheet sets the root's position and would cancel `sticky`.
  return isBareBand ? <div className={`${BAND} ${STICKY}`}>{tabs}</div> : tabs
}

export interface TabPanelProps {
  id: string
  children: React.ReactNode
  className?: string
}

export function TabPanel({ id, children, className }: TabPanelProps) {
  return (
    <HeroTabs.Panel
      id={id}
      className={["mt-0 w-full p-0 outline-none", className]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </HeroTabs.Panel>
  )
}
