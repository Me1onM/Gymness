"use client"

import React from "react"
import {
  Button as HeroButton,
  type ButtonProps as HeroButtonProps,
} from "@heroui/react"
import type { VariantProps } from "tailwind-variants"
import { tv } from "@/ui/lib/tv"

/**
 * Figma "Button" (83:1864): Primary / Secondary / Tertiary / Danger / Link ×
 * sm 28 / md 34 / lg 42. Colours drive HeroUI's own --button-* variables so
 * its hover/pressed rules pick them up. HeroUI's press scale and
 * opacity-based disabled are cancelled — Figma has neither.
 */
export const buttonStyles = tv({
  base: [
    "inline-flex items-center justify-center rounded-md font-semibold whitespace-nowrap",
    "active:transform-none data-[pressed=true]:transform-none",
    "data-[focus-visible=true]:ring-offset-0",
    "disabled:opacity-100 aria-disabled:opacity-100",
    "[&_svg]:mx-0 [&_svg]:my-0 [&_svg]:size-4",
  ],
  variants: {
    variant: {
      primary: [
        "[--button-bg:var(--color-teal-500)] [--button-bg-hover:var(--color-teal-600)] [--button-bg-pressed:var(--color-teal-700)] [--button-fg:var(--color-neutral-0)]",
        "disabled:[--button-bg:var(--color-neutral-200)] disabled:[--button-fg:var(--color-neutral-400)]",
      ],
      secondary: [
        "border border-(--color-neutral-300)",
        "[--button-bg:var(--color-neutral-0)] [--button-bg-hover:var(--color-neutral-50)] [--button-bg-pressed:var(--color-neutral-100)] [--button-fg:var(--color-neutral-900)]",
        "data-[hovered=true]:border-(--color-neutral-400) data-[pressed=true]:border-(--color-neutral-400)",
        "data-[focus-visible=true]:border-(--color-teal-500) data-[focus-visible=true]:ring-1",
        "data-[pending=true]:[--button-fg:var(--color-neutral-600)]",
        "disabled:border-(--color-neutral-200) disabled:[--button-bg:var(--color-neutral-50)] disabled:[--button-fg:var(--color-neutral-400)]",
      ],
      tertiary: [
        "[--button-bg:transparent] [--button-bg-hover:var(--color-neutral-100)] [--button-bg-pressed:var(--color-neutral-200)] [--button-fg:var(--color-neutral-700)]",
        "data-[hovered=true]:[--button-fg:var(--color-neutral-900)] data-[pressed=true]:[--button-fg:var(--color-neutral-900)]",
        "data-[pending=true]:[--button-fg:var(--color-neutral-500)]",
        "disabled:[--button-fg:var(--color-neutral-400)]",
      ],
      danger: [
        "[--button-bg:var(--color-danger-icon)] [--button-bg-hover:var(--color-danger-text)] [--button-bg-pressed:var(--color-danger-pressed)] [--button-fg:var(--color-neutral-0)]",
        "data-[focus-visible=true]:ring-(--color-danger-icon)",
        "disabled:[--button-bg:var(--color-neutral-200)] disabled:[--button-fg:var(--color-neutral-400)]",
      ],
      link: [
        "min-w-0 px-0 rounded-sm underline-offset-2",
        "[--button-bg:transparent] [--button-bg-hover:transparent] [--button-bg-pressed:transparent] [--button-fg:var(--color-teal-600)]",
        "data-[hovered=true]:underline data-[hovered=true]:[--button-fg:var(--color-teal-700)]",
        "data-[pressed=true]:underline data-[pressed=true]:[--button-fg:var(--color-teal-800)]",
        "data-[focus-visible=true]:-mx-1 data-[focus-visible=true]:px-1",
        "disabled:no-underline disabled:[--button-fg:var(--color-neutral-400)]",
      ],
    },
    size: {
      sm: "h-7 gap-1.5 text-label-s",
      md: "h-(--control-height-md) gap-2 text-label-m",
      lg: "h-(--control-height-lg) gap-2 text-label-m",
    },
  },
  compoundVariants: [
    {
      variant: ["primary", "secondary", "tertiary", "danger"],
      size: "sm",
      class: "min-w-16 px-3",
    },
    {
      variant: ["primary", "secondary", "tertiary", "danger"],
      size: "md",
      class: "min-w-20 px-3.5",
    },
    {
      variant: ["primary", "secondary", "tertiary", "danger"],
      size: "lg",
      class: "min-w-24 px-4",
    },
  ],
  defaultVariants: {
    variant: "primary",
    size: "md",
  },
})

type ButtonStyleProps = VariantProps<typeof buttonStyles>

export type ButtonVariant = NonNullable<ButtonStyleProps["variant"]>
export type ButtonSize = NonNullable<ButtonStyleProps["size"]>

export interface ButtonProps extends Omit<
  HeroButtonProps,
  "variant" | "size" | "className" | "children"
> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Figma icon-leading slot (16px). */
  icon?: React.ReactNode
  /** Figma Loading state: the label shown while isPending ("Saving", "Deleting", "Wait"). */
  pendingLabel?: React.ReactNode
  className?: string
  children: React.ReactNode
}

export function Button({
  variant = "primary",
  size = "md",
  icon,
  pendingLabel,
  isPending,
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <HeroButton
      {...rest}
      variant="ghost"
      size={size}
      isPending={isPending}
      className={buttonStyles({ variant, size, className })}
    >
      {icon}
      {isPending && pendingLabel !== undefined ? pendingLabel : children}
    </HeroButton>
  )
}
