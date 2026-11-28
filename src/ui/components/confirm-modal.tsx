"use client"

import React from "react"
import { AlertDialog } from "@heroui/react"
import { Button } from "@/ui/components/button"
import {
  OverlayActions,
  overlayScrim,
  overlayTitle,
} from "@/ui/components/overlays/overlay-parts"

export interface ConfirmModalProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  /** A question: "Suspend this member?" */
  title: string
  description?: React.ReactNode
  /** Extra fields (Figma "With fields": reason + duration). Widens the modal to 480. */
  children?: React.ReactNode
  /** The verb: "Suspend", "Remove", "Delete". */
  confirmLabel: string
  /** Figma confirm buttons are Danger for destructive actions, Primary otherwise. */
  tone?: "danger" | "primary"
  cancelLabel?: string
  onConfirm: () => void
  isConfirmPending?: boolean
  /** Button text while pending, e.g. "Suspending". */
  confirmPendingLabel?: string
  isConfirmDisabled?: boolean
}

/**
 * Figma "Confirm modal" (109:2053): Simple W400, With fields W480, radius 2XL,
 * Overlay elevation. Header 20/18/24 with a neutral-100 bottom border and a
 * question title; body 18/24 with body-s neutral-600 copy (+ fields, 16
 * gaps); footer 16/24 with a neutral-100 top border, Cancel + the verb.
 * AlertDialog semantics: it does not close on backdrop press.
 */
export function ConfirmModal({
  isOpen,
  onOpenChange,
  title,
  description,
  children,
  confirmLabel,
  tone = "danger",
  cancelLabel = "Cancel",
  onConfirm,
  isConfirmPending = false,
  confirmPendingLabel,
  isConfirmDisabled,
}: ConfirmModalProps) {
  return (
    <AlertDialog>
      <AlertDialog.Backdrop
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        className={overlayScrim}
      >
        <AlertDialog.Container
          placement="center"
          className="w-full p-10 sm:w-full"
        >
          <AlertDialog.Dialog
            className={`flex max-w-full flex-col gap-0 overflow-hidden rounded-2xl bg-(--color-neutral-0) p-0 shadow-overlay outline-none ${
              children ? "w-[480px]" : "w-[400px]"
            }`}
          >
            <header className="border-b border-(--color-neutral-100) px-6 pt-5 pb-[18px]">
              <AlertDialog.Heading className={overlayTitle}>
                {title}
              </AlertDialog.Heading>
            </header>
            <div className="flex flex-col gap-4 px-6 py-[18px]">
              {description && (
                <p className="text-body-s text-(color:--color-neutral-600)">
                  {description}
                </p>
              )}
              {children}
            </div>
            <OverlayActions className="border-t border-(--color-neutral-100) px-6 py-4">
              <Button
                variant="secondary"
                onPress={() => onOpenChange(false)}
                isDisabled={isConfirmPending}
              >
                {cancelLabel}
              </Button>
              <Button
                variant={tone}
                onPress={onConfirm}
                isPending={isConfirmPending}
                pendingLabel={confirmPendingLabel}
                isDisabled={isConfirmDisabled}
              >
                {confirmLabel}
              </Button>
            </OverlayActions>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </AlertDialog>
  )
}
