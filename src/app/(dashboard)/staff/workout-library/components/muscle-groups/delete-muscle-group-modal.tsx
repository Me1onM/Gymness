"use client"

import React from "react"
import { ConfirmModal } from "@gymness/ui"
import type { MuscleGroupItem } from "../../hooks/useWorkoutLibrary"

interface DeleteMuscleGroupModalProps {
  isOpen: boolean
  onClose: () => void
  muscleGroup: MuscleGroupItem | null
  onConfirmDelete: (id: string) => Promise<unknown>
  isDeleting: boolean
}

/** A muscle group still used by exercises cannot be deleted; the modal says so and keeps Delete off. */
export function DeleteMuscleGroupModal({
  isOpen,
  onClose,
  muscleGroup,
  onConfirmDelete,
  isDeleting,
}: DeleteMuscleGroupModalProps) {
  const exerciseCount = muscleGroup?.exerciseCount ?? 0
  const isInUse = exerciseCount > 0

  const handleDelete = async () => {
    if (!muscleGroup) return
    try {
      await onConfirmDelete(muscleGroup.id)
      onClose()
    } catch {
      // The hook reports the failure; the modal stays open to retry.
    }
  }

  return (
    <ConfirmModal
      isOpen={isOpen && !!muscleGroup}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={`Delete ${muscleGroup?.name ?? "muscle group"}?`}
      description={
        isInUse
          ? `This muscle group is currently used by ${exerciseCount} exercise${
              exerciseCount === 1 ? "" : "s"
            }. Reassign those exercises before deleting.`
          : `This cannot be undone. ${muscleGroup?.name ?? "It"} is not used by any exercise or machine.`
      }
      tone="danger"
      confirmLabel="Delete"
      confirmPendingLabel="Deleting"
      isConfirmPending={isDeleting}
      isConfirmDisabled={isInUse}
      onConfirm={handleDelete}
    />
  )
}
