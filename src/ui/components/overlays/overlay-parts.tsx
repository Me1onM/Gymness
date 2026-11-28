"use client"

import React from "react"
import { IconX12 } from "@/ui/icons"
import { IconButton } from "@/ui/components/icon-button"

/** Figma scrim (Staff New Staff Drawer 427:14174): neutral-900 at 45%. */
export const overlayScrim = "bg-(--color-neutral-900)/45"

/**
 * heading-l (20/26, -0.3) neutral-900 — every Figma modal and drawer title.
 * Explicit font-bold beats HeroUI's heading font-medium; colour goes through
 * [color:] because HeroUI's tailwind-merge reads text-heading-l as a colour.
 */
export const overlayTitle =
  "m-0 min-w-0 flex-1 text-heading-l font-bold [color:var(--color-neutral-900)]"

export function OverlayCloseButton({
  onClose,
  label = "Close",
}: {
  onClose: () => void
  label?: string
}) {
  return <IconButton aria-label={label} icon={<IconX12 />} onPress={onClose} />
}

/** Footer actions row: right-aligned, 8px apart. A leading tertiary action can sit left of a spacer. */
export function OverlayActions({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={["flex items-center justify-end gap-2", className]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  )
}
