"use client"

import React from "react"
import { Modal } from "@heroui/react"
import {
  OverlayActions,
  OverlayCloseButton,
  overlayScrim,
  overlayTitle,
} from "@/ui/components/overlays/overlay-parts"

export interface FormModalProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  title: React.ReactNode
  /** body-m line under the title, e.g. "Creates a damage report against one machine." */
  description?: React.ReactNode
  /** Figma: 480 standard (Bulk reassign, Point rule), 640 wide forms (Report, PM, Inspection), 840 two-column (Package). */
  width?: 480 | 640 | 840
  /** Header and footer rules (Package modal 583:19929); the Report modal has none. */
  dividers?: boolean
  children: React.ReactNode
  /** Cancel + primary; the primary is `type="submit"` when `onSubmit` is set. */
  footer?: React.ReactNode
  /** Wraps body and footer in a <form> so Enter submits and native validation runs. */
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void
  isDismissable?: boolean
  closeLabel?: string
}

/**
 * Figma form modal (Report 775:135686, Bulk reassign 698:31283): radius 2XL
 * 16, Overlay elevation, no dividers. Header 20/24 padding, heading-l title
 * + close Icon button, optional body-m neutral-500 description. Body 20/24,
 * 16 gaps, scrolls when tall. Footer 16/24, right-aligned actions.
 */
export function FormModal({
  isOpen,
  onOpenChange,
  title,
  description,
  width = 480,
  dividers = false,
  children,
  footer,
  onSubmit,
  isDismissable = true,
  closeLabel,
}: FormModalProps) {
  const body = (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-5">
      {children}
    </div>
  )
  const actions = footer && (
    <OverlayActions
      className={
        dividers
          ? "shrink-0 border-t border-(--color-neutral-100) px-6 pt-4 pb-5"
          : "shrink-0 px-6 py-4"
      }
    >
      {footer}
    </OverlayActions>
  )

  return (
    <Modal>
      <Modal.Backdrop
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        isDismissable={isDismissable}
        className={overlayScrim}
      >
        <Modal.Container placement="center" className="w-full p-10 sm:w-full">
          <Modal.Dialog
            style={{ width }}
            className="flex max-h-full max-w-full flex-col gap-0 overflow-hidden rounded-2xl bg-(--color-neutral-0) p-0 shadow-overlay outline-none"
          >
            <header
              className={
                dividers
                  ? "flex shrink-0 flex-col gap-1 border-b border-(--color-neutral-200) px-6 pt-5 pb-4"
                  : "flex shrink-0 flex-col gap-1 px-6 py-5"
              }
            >
              <div className="flex items-center gap-2">
                <Modal.Heading className={overlayTitle}>{title}</Modal.Heading>
                <OverlayCloseButton
                  onClose={() => onOpenChange(false)}
                  label={closeLabel}
                />
              </div>
              {description && (
                <p className="text-body-m text-(color:--color-neutral-500)">
                  {description}
                </p>
              )}
            </header>
            {onSubmit ? (
              <form
                onSubmit={onSubmit}
                className="flex min-h-0 flex-1 flex-col"
                noValidate
              >
                {body}
                {actions}
              </form>
            ) : (
              <>
                {body}
                {actions}
              </>
            )}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}
