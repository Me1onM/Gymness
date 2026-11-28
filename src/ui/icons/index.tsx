import React from "react"
import { LuLayoutGrid } from "react-icons/lu"
import type { IconProps } from "@/ui/icons/create-icon"

export * from "@/ui/icons/create-icon"
export * from "@/ui/icons/figma-icons"

/** Lucide layout-grid: an exact geometric match for the Figma Dashboard icon, so Lucide is used (Q8). */
export function IconLayoutGrid({ className, style, ...rest }: IconProps) {
  const label = rest["aria-label"]
  return (
    <LuLayoutGrid
      size={20}
      className={className}
      style={style}
      aria-label={label}
      aria-hidden={label === undefined ? true : undefined}
      focusable="false"
    />
  )
}
