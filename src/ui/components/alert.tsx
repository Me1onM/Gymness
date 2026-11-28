"use client"

import React from "react"
import { tv } from "@/ui/lib/tv"
import {
  IconCircleCheck20,
  IconCircleX20,
  IconInfo20,
  IconTriangleAlert20,
  IconX12,
} from "@/ui/icons"
import { Button } from "@/ui/components/button"
import { IconButton } from "@/ui/components/icon-button"

export type AlertTone = "info" | "success" | "warning" | "danger"

const TONE_ICON = {
  info: IconInfo20,
  success: IconCircleCheck20,
  warning: IconTriangleAlert20,
  danger: IconCircleX20,
} as const

/**
 * Figma "Alert" (271:6979): 14px padding, radius 8, tone bg + border, 20px
 * tone icon, label-m title in the tone text colour over a body-s neutral-700
 * line, 12px gaps. Sits inside the content column and is about the thing on
 * screen.
 */
const alertStyles = tv({
  slots: {
    root: "flex gap-3 rounded-lg border p-3.5",
    icon: "size-5 shrink-0",
    title: "text-label-m",
  },
  variants: {
    tone: {
      info: {
        root: "border-(--color-info-border) bg-(--color-info-bg)",
        icon: "text-(color:--color-info-icon)",
        title: "text-(color:--color-info-text)",
      },
      success: {
        root: "border-(--color-success-border) bg-(--color-success-bg)",
        icon: "text-(color:--color-success-icon)",
        title: "text-(color:--color-success-text)",
      },
      warning: {
        root: "border-(--color-warning-border) bg-(--color-warning-bg)",
        icon: "text-(color:--color-warning-icon)",
        title: "text-(color:--color-warning-text)",
      },
      danger: {
        root: "border-(--color-danger-border) bg-(--color-danger-bg)",
        icon: "text-(color:--color-danger-icon)",
        title: "text-(color:--color-danger-text)",
      },
    },
  },
})

export interface AlertAction {
  label: string
  onPress: () => void
}

export interface AlertProps {
  tone?: AlertTone
  title: React.ReactNode
  description?: React.ReactNode
  /** Link-style action; a Danger alert gets a Danger button instead (owner decision 2026-09-03). */
  action?: AlertAction
  /** Dismiss control. Ignored on Danger: a danger alert that needs action is never dismissible. */
  onDismiss?: () => void
  dismissLabel?: string
  className?: string
}

export function Alert({
  tone = "info",
  title,
  description,
  action,
  onDismiss,
  dismissLabel = "Dismiss",
  className,
}: AlertProps) {
  const styles = alertStyles({ tone })
  const Icon = TONE_ICON[tone]
  const isDanger = tone === "danger"

  return (
    <div
      role={isDanger || tone === "warning" ? "alert" : "status"}
      // One line centres against the taller action; with a description the icon stays on the title line.
      className={styles.root({
        className: [description ? "items-start" : "items-center", className]
          .filter(Boolean)
          .join(" "),
      })}
    >
      <Icon aria-hidden="true" className={styles.icon()} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className={styles.title()}>{title}</p>
        {description && (
          <p className="text-body-s text-(color:--color-neutral-700)">
            {description}
          </p>
        )}
      </div>
      {action &&
        (isDanger ? (
          <Button
            variant="danger"
            size="sm"
            onPress={action.onPress}
            className="shrink-0"
          >
            {action.label}
          </Button>
        ) : (
          <Button
            variant="link"
            size="sm"
            onPress={action.onPress}
            className="shrink-0"
          >
            {action.label}
          </Button>
        ))}
      {onDismiss && !isDanger && (
        <IconButton
          aria-label={dismissLabel}
          icon={<IconX12 />}
          onPress={onDismiss}
          className="shrink-0"
        />
      )}
    </div>
  )
}
