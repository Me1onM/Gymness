"use client"

import React from "react"
import { ConfirmModal, ProgressBar } from "@gymness/ui"

interface BulkDeleteExerciseModalProps {
  isOpen: boolean
  onClose: () => void
  selectedCount: number
  onConfirmDelete: () => Promise<unknown>
  isDeleting: boolean
  progress?: { current: number; total: number }
}

export function BulkDeleteExerciseModal({
  isOpen,
  onClose,
  selectedCount,
  onConfirmDelete,
  isDeleting,
  progress,
}: BulkDeleteExerciseModalProps) {
  const noun = `${selectedCount.toLocaleString()} exercise${selectedCount > 1 ? "s" : ""}`
  const showProgress = isDeleting && !!progress && progress.total > 0

  return (
    <ConfirmModal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={`Delete ${noun}?`}
      description="This action cannot be undone. These exercises will be permanently removed from the member app and unlinked from any machines and workout plans."
      tone="danger"
      confirmLabel={`Delete ${noun}`}
      confirmPendingLabel="Deleting"
      isConfirmPending={isDeleting}
      onConfirm={() => void onConfirmDelete()}
    >
      {showProgress && (
        <ProgressBar
          tone="danger"
          label={`Deleting ${progress.current} of ${progress.total}`}
          value={progress.current}
          maxValue={progress.total}
          showValue
        />
      )}
    </ConfirmModal>
  )
}
