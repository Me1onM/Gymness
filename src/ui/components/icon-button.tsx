"use client"

import React from "react"
import {
  Button as HeroButton,
  type ButtonProps as HeroButtonProps,
} from "@heroui/react"
import { tv } from "@/ui/lib/tv"

/**
 * Figma "Icon button" (39:1334): 24px row action, 12px icon. Tone carries
 * meaning; Disabled uses one muted treatment for both tones so a disabled
 * control never still reads as danger. Figma defines no hover/pressed look.
 */
const iconButtonStyles = tv({
  base: [
    "size-icon-button min-w-0 rounded-md border p-0",
    "active:transform-none data-[pressed=true]:transform-none",
    "data-[focus-visible=true]:ring-offset-0",
    "disabled:opacity-100 aria-disabled:opacity-100",
    "[&_svg]:size-3",
    "disabled:border-(--color-neutral-200) disabled:[--button-bg:var(--color-neutral-100)] disabled:[--button-fg:var(--color-neutral-400)]",
  ],
  variants: {
    tone: {
      neutral:
        "border-(--color-neutral-300) [--button-bg:var(--color-neutral-0)] [--button-bg-hover:var(--color-neutral-0)] [--button-bg-pressed:var(--color-neutral-0)] [--button-fg:var(--color-neutral-600)]",
      danger:
        "border-(--color-danger-border) [--button-bg:var(--color-danger-bg)] [--button-bg-hover:var(--color-danger-bg)] [--button-bg-pressed:var(--color-danger-bg)] [--button-fg:var(--color-danger-icon)]",
    },
  },
  defaultVariants: {
    tone: "neutral",
  },
})

export interface IconButtonProps extends Omit<
  HeroButtonProps,
  "variant" | "size" | "isIconOnly" | "className" | "children"
> {
  tone?: "neutral" | "danger"
  icon: React.ReactNode
  /** Required: an icon-only control needs an accessible name. */
  "aria-label": string
  className?: string
}

export function IconButton({
  tone = "neutral",
  icon,
  className,
  ...rest
}: IconButtonProps) {
  return (
    <HeroButton
      {...rest}
      variant="ghost"
      isIconOnly
      className={iconButtonStyles({ tone, className })}
    >
      {icon}
    </HeroButton>
  )
}
