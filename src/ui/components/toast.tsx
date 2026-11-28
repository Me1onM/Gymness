"use client"

import React from "react"
import {
  Button as HeroButton,
  Toast as HeroToast,
  toast,
  type ToastContentValue,
} from "@heroui/react"
import { tv } from "@/ui/lib/tv"
import {
  IconCircleCheck,
  IconCircleX,
  IconInfo,
  IconTriangleAlert,
  IconX,
} from "@/ui/icons"

type ToastTone = "success" | "info" | "warning" | "danger"

const TONE_ICON = {
  success: IconCircleCheck,
  info: IconInfo,
  warning: IconTriangleAlert,
  danger: IconCircleX,
} as const

function toneOf(variant: ToastContentValue["variant"]): ToastTone {
  if (variant === "success" || variant === "warning" || variant === "danger")
    return variant
  return "info"
}

/**
 * Figma "Toast" (87:1863): 360 wide, white, neutral-200 border, radius 8,
 * Overlay elevation, 3px accent bar in the tone icon colour. Body 12/14,
 * 10 gaps: 16px tone icon, body-m neutral-900 message, label-m action in the
 * tone text colour; Danger alone carries a dismiss control.
 */
const toastStyles = tv({
  slots: {
    accent: "w-[3px] shrink-0 self-stretch",
    icon: "size-4 shrink-0",
    action: "",
  },
  variants: {
    tone: {
      success: {
        accent: "bg-(--color-success-icon)",
        icon: "text-(color:--color-success-icon)",
        action: "[--button-fg:var(--color-success-text)]",
      },
      info: {
        accent: "bg-(--color-info-icon)",
        icon: "text-(color:--color-info-icon)",
        action: "[--button-fg:var(--color-info-text)]",
      },
      warning: {
        accent: "bg-(--color-warning-icon)",
        icon: "text-(color:--color-warning-icon)",
        action: "[--button-fg:var(--color-warning-text)]",
      },
      danger: {
        accent: "bg-(--color-danger-icon)",
        icon: "text-(color:--color-danger-icon)",
        action: "[--button-fg:var(--color-danger-text)]",
      },
    },
  },
})

const ghostButton =
  "h-auto min-w-0 rounded-sm p-0 [--button-bg:transparent] [--button-bg-hover:transparent] [--button-bg-pressed:transparent] active:transform-none data-[pressed=true]:transform-none data-[focus-visible=true]:ring-offset-0"

type QueuedToast = React.ComponentProps<
  typeof HeroToast<ToastContentValue>
>["toast"]

function FigmaToast({ toast: item }: { toast: QueuedToast }) {
  const { title, description, variant, actionProps } = item.content ?? {}
  const tone = toneOf(variant)
  const styles = toastStyles({ tone })
  const Icon = TONE_ICON[tone]

  return (
    <HeroToast
      toast={item}
      variant={variant}
      className="w-[360px] items-stretch gap-0 overflow-hidden rounded-lg border border-(--color-neutral-200) bg-(--color-neutral-0) p-0 shadow-overlay"
    >
      <span aria-hidden="true" className={styles.accent()} />
      <div className="flex min-w-0 flex-1 items-center gap-2.5 px-3.5 py-3">
        <Icon aria-hidden="true" className={styles.icon()} />
        <HeroToast.Content className="min-w-0 flex-1 gap-0">
          <HeroToast.Title className="text-body-m font-normal [color:var(--color-neutral-900)]">
            {title}
          </HeroToast.Title>
          {description && (
            <HeroToast.Description className="text-body-s [color:var(--color-neutral-500)]">
              {description}
            </HeroToast.Description>
          )}
        </HeroToast.Content>
        {actionProps?.children && (
          <HeroButton
            {...actionProps}
            variant="ghost"
            className={`${ghostButton} shrink-0 text-label-m font-semibold ${styles.action()}`}
          />
        )}
        {tone === "danger" && (
          <HeroButton
            slot="close"
            variant="ghost"
            isIconOnly
            aria-label="Dismiss"
            className={`${ghostButton} size-4 shrink-0 [--button-fg:var(--color-neutral-600)] [&_svg]:m-0 [&_svg]:size-4`}
          >
            <IconX />
          </HeroButton>
        )}
      </div>
    </HeroToast>
  )
}

/** Mount once near the app root. 360 wide, top-right (user decision; Figma draws bottom-right). */
export function ToastHost() {
  return (
    <HeroToast.Provider placement="top end" width={360} gap={8}>
      {({ toast: item }) => <FigmaToast toast={item} />}
    </HeroToast.Provider>
  )
}

export interface NotifyOptions {
  description?: React.ReactNode
  /** Figma actions: Undo, View, Retry. */
  action?: { label: string; onPress: () => void }
  /** ms; defaults to 4000, and Danger stays until dismissed (0). */
  timeout?: number
}

function toOptions(options: NotifyOptions | undefined, defaultTimeout: number) {
  return {
    description: options?.description,
    timeout: options?.timeout ?? defaultTimeout,
    actionProps: options?.action
      ? { children: options.action.label, onPress: options.action.onPress }
      : undefined,
  }
}

/** Figma §09: auto-dismiss after 4s, except Danger. */
export const notify = {
  success: (message: React.ReactNode, options?: NotifyOptions) =>
    toast.success(message, toOptions(options, 4000)),
  info: (message: React.ReactNode, options?: NotifyOptions) =>
    toast.info(message, toOptions(options, 4000)),
  warning: (message: React.ReactNode, options?: NotifyOptions) =>
    toast.warning(message, toOptions(options, 4000)),
  danger: (message: React.ReactNode, options?: NotifyOptions) =>
    toast.danger(message, toOptions(options, 0)),
}
