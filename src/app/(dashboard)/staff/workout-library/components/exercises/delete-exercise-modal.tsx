"use client"

import React from "react"
import { ConfirmModal } from "@gymness/ui"
import type { ExerciseItem } from "../../hooks/useWorkoutLibrary"

interface DeleteExerciseModalProps {
  isOpen: boolean
  onClose: () => void
  exercise: ExerciseItem | null
  onConfirmDelete: (id: string) => Promise<unknown>
  isDeleting: boolean
}

export function DeleteExerciseModal({
  isOpen,
  onClose,
  exercise,
  onConfirmDelete,
  isDeleting,
}: DeleteExerciseModalProps) {
  const handleDelete = async () => {
    if (!exercise) return
    try {
      await onConfirmDelete(exercise.id)
      onClose()
    } catch {
      // The hook reports the failure; the modal stays open to retry.
    }
  }

  return (
    <ConfirmModal
      isOpen={isOpen && !!exercise}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={`Delete ${exercise?.name ?? "exercise"}?`}
      description="This cannot be undone. It is removed from the member app and unlinked from any machine."
      tone="danger"
      confirmLabel="Delete"
      confirmPendingLabel="Deleting"
      isConfirmPending={isDeleting}
      onConfirm={handleDelete}
    />
  )
}
