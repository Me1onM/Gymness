import React from "react"
import { Chip } from "@heroui/react"
import { tv } from "@/ui/lib/tv"

/**
 * Semantic tone, not a domain value — callers map their own status
 * (payment/subscription/equipment/... from @gymness/api-contract) to one of
 * these tones. See packages/ui/src/components/domain/* for that mapping.
 */
export type StatusTone =
  "success" | "warning" | "danger" | "info" | "neutral" | "brand"

/**
 * Figma "Status badge" (106:2003): dot + label, 8×2 padding, radius 4, no
 * border; dot and label share the role's text colour. HeroUI Chip's own
 * leading-5 / font-medium are overridden because they would otherwise win
 * over the label-s token's line-height and weight.
 */
const statusChip = tv({
  base: "h-auto gap-[5px] rounded-sm border-0 px-2 py-0.5 text-label-s leading-[1.2] font-semibold [--chip-bg:var(--badge-bg)] [--chip-fg:var(--badge-fg)]",
  variants: {
    tone: {
      success:
        "[--badge-bg:var(--color-success-bg)] [--badge-fg:var(--color-success-text)]",
      warning:
        "[--badge-bg:var(--color-warning-bg)] [--badge-fg:var(--color-warning-text)]",
      danger:
        "[--badge-bg:var(--color-danger-bg)] [--badge-fg:var(--color-danger-text)]",
      info: "[--badge-bg:var(--color-info-bg)] [--badge-fg:var(--color-info-text)]",
      neutral:
        "[--badge-bg:var(--color-neutral-role-bg)] [--badge-fg:var(--color-neutral-role-text)]",
      brand:
        "[--badge-bg:var(--color-teal-50)] [--badge-fg:var(--color-teal-700)]",
    },
  },
  defaultVariants: {
    tone: "neutral",
  },
})

export interface StatusBadgeProps {
  tone: StatusTone
  label: string
  /** Role-coloured dot before the label (Figma always shows it). Ignored when `icon` is set. */
  dot?: boolean
  icon?: React.ReactNode
  size?: "sm" | "md" | "lg"
  className?: string
}

export function StatusBadge({
  tone,
  label,
  dot = true,
  icon,
  size = "sm",
  className,
}: StatusBadgeProps) {
  return (
    <Chip
      size={size}
      variant="secondary"
      className={statusChip({ tone, className })}
    >
      {icon ? (
        icon
      ) : dot ? (
        <span className="size-[5px] shrink-0 rounded-full bg-current" />
      ) : null}
      <Chip.Label className="px-0">{label}</Chip.Label>
    </Chip>
  )
}
