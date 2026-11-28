"use client"

import React from "react"
import { Alert, ConfirmModal, ProgressBar } from "@gymness/ui"

interface BulkDeleteMuscleGroupModalProps {
  isOpen: boolean
  onClose: () => void
  selectedCount: number
  /** Selected groups still linked to exercises, which cannot be deleted. */
  blockedCount?: number
  deletableCount?: number
  onConfirmDelete: () => Promise<unknown>
  isDeleting: boolean
  progress?: { current: number; total: number }
}

export function BulkDeleteMuscleGroupModal({
  isOpen,
  onClose,
  selectedCount,
  blockedCount = 0,
  deletableCount = selectedCount,
  onConfirmDelete,
  isDeleting,
  progress,
}: BulkDeleteMuscleGroupModalProps) {
  const plural = (count: number) => (count > 1 ? "s" : "")
  const noun = `${selectedCount.toLocaleString()} muscle group${plural(selectedCount)}`
  const showProgress = isDeleting && !!progress && progress.total > 0

  return (
    <ConfirmModal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={`Delete ${noun}?`}
      description="This action cannot be undone. These muscle groups will be permanently removed and unlinked from any exercises and machines."
      tone="danger"
      confirmLabel={
        blockedCount > 0
          ? `Delete ${deletableCount.toLocaleString()} unused`
          : `Delete ${noun}`
      }
      confirmPendingLabel="Deleting"
      isConfirmPending={isDeleting}
      isConfirmDisabled={deletableCount === 0}
      onConfirm={() => void onConfirmDelete()}
    >
      {blockedCount > 0 && (
        <Alert
          tone="warning"
          title={`${blockedCount} muscle group${plural(blockedCount)} cannot be deleted`}
          description={`They are currently linked to exercises. Reassign those exercises before deleting. ${
            deletableCount > 0
              ? `Only the remaining ${deletableCount} unused muscle group${plural(deletableCount)} will be deleted.`
              : "None of the selected muscle groups can be deleted."
          }`}
        />
      )}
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
