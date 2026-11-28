"use client"

import React from "react"
import {
  Button,
  FieldReadout,
  FormModal,
  ImagePreview,
  StatusBadge,
} from "@gymness/ui"
import { formatDate } from "@/lib/format"
import type { MuscleGroupItem } from "../../hooks/useWorkoutLibrary"

interface MuscleGroupDetailModalProps {
  muscleGroup: MuscleGroupItem | null
  onOpenChange: (isOpen: boolean) => void
  onEdit: (muscleGroup: MuscleGroupItem) => void
}

/** Read-only view of one muscle group: its diagram and how much of the library uses it. */
export function MuscleGroupDetailModal({
  muscleGroup,
  onOpenChange,
  onEdit,
}: MuscleGroupDetailModalProps) {
  return (
    <FormModal
      dividers
      width={640}
      isOpen={!!muscleGroup}
      onOpenChange={onOpenChange}
      title={muscleGroup?.name ?? ""}
      description={muscleGroup?.bodyPart}
      footer={
        muscleGroup && (
          <>
            <div className="flex-1" />
            <Button variant="secondary" onPress={() => onOpenChange(false)}>
              Close
            </Button>
            <Button onPress={() => onEdit(muscleGroup)}>Edit</Button>
          </>
        )
      }
    >
      {muscleGroup && (
        <div className="flex flex-col gap-4">
          <ImagePreview
            src={muscleGroup.imageUrl}
            alt={`${muscleGroup.name} diagram`}
            noun="diagram"
          />
          <div className="grid grid-cols-2 gap-4">
            <FieldReadout
              label="Key"
              value={<span className="font-mono">{muscleGroup.code}</span>}
            />
            <FieldReadout label="Body part" value={muscleGroup.bodyPart} />
            <FieldReadout
              label="Diagram"
              value={
                muscleGroup.imageUrl ? (
                  <StatusBadge tone="success" label="Present" />
                ) : (
                  <StatusBadge tone="warning" label="Missing" />
                )
              }
            />
            <FieldReadout
              label="Last updated"
              value={formatDate(muscleGroup.updatedAt)}
            />
            <FieldReadout
              label="Exercises"
              value={muscleGroup.exerciseCount ?? 0}
            />
            <FieldReadout
              label="Equipment"
              value={muscleGroup.equipmentCount ?? 0}
            />
          </div>
          {muscleGroup.description && (
            <div className="flex flex-col gap-1.5">
              <p className="text-micro uppercase text-(--color-neutral-role-strong)">
                Description
              </p>
              <p className="text-body-m whitespace-pre-line text-foreground">
                {muscleGroup.description}
              </p>
            </div>
          )}
        </div>
      )}
    </FormModal>
  )
}
